
import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { 
  TaskStatus,
  ApprovalStatus,
  runMonteCarloSimulation
} from '../utils/imports';

const HARDENING_EFFICIENCY = {
  guard_ring: 0.3,
  isolation_trench: 0.4,
  doping_adjustment: 0.25,
  layout_spacing: 0.2
};

async function applyHardeningAndRestartSimulation(
  taskId: string,
  userId: string | undefined
) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      hardeningRecords: {
        include: { measures: true },
        orderBy: { iteration: 'desc' },
        take: 1
      },
      deviceLayers: true,
      sensitiveNodes: true
    }
  });

  if (!task) return;

  const lastHardening = task.hardeningRecords[0];
  let errorRateAfter = task.currentErrorRate || 0.01;

  if (lastHardening && lastHardening.measures.length > 0) {
    let totalReduction = 0;
    for (const measure of lastHardening.measures) {
      const efficiency = HARDENING_EFFICIENCY[measure.type as keyof typeof HARDENING_EFFICIENCY] || 0.2;
      totalReduction += efficiency;
    }
    totalReduction = Math.min(0.7, totalReduction);
    errorRateAfter = Math.max(0.0001, (task.currentErrorRate || 0.01) * (1 - totalReduction));
  }

  const newIteration = task.iterations + 1;

  await prisma.task.update({
    where: { id: taskId },
    data: {
      iterations: newIteration,
      currentIteration: newIteration,
      status: TaskStatus.TRANSPORT_SIMULATION,
      currentErrorRate: errorRateAfter,
      statusHistory: {
        create: {
          status: TaskStatus.TRANSPORT_SIMULATION,
          operatorId: userId,
          remark: `加固措施已应用，启动第 ${newIteration} 次重新模拟`
        }
      }
    }
  });

  const simulationRun = await prisma.simulationRun.create({
    data: {
      taskId,
      iteration: newIteration,
      status: 'running',
      startedAt: new Date()
    }
  });

  const radParams = task.radiationParams ? 
    (typeof task.radiationParams === 'string' ? JSON.parse(task.radiationParams) : task.radiationParams) 
    : undefined;

  runMonteCarloSimulation(
    taskId,
    (progress) => {
      console.log(`Re-simulation progress for task ${taskId}: ${progress}%`);
    },
    radParams,
    undefined,
    task.deviceLayers as any,
    task.sensitiveNodes?.map((n: any) => ({
      id: n.id,
      name: n.name,
      position: { x: n.positionX, y: n.positionY, z: n.positionZ },
      thresholdCharge: n.thresholdCharge
    }))
  ).then(async (result) => {
    const { tracks, depositions, errorRate } = result;

    for (const track of tracks) {
      await prisma.particleTrack.create({
        data: {
          simulationRunId: simulationRun.id,
          particleType: track.particleType,
          initialEnergy: track.initialEnergy,
          positions: track.positions as any,
          energyLoss: track.energyLoss as any
        }
      });
    }

    for (const dep of depositions) {
      await prisma.energyDeposition.create({
        data: {
          simulationRunId: simulationRun.id,
          positionX: dep.position.x,
          positionY: dep.position.y,
          positionZ: dep.position.z,
          energy: dep.energy
        }
      });
    }

    await prisma.simulationRun.update({
      where: { id: simulationRun.id },
      data: {
        status: 'completed',
        particleCount: tracks.length,
        duration: 5.0,
        completedAt: new Date()
      }
    });

    const finalErrorRate = Math.min(errorRateAfter, errorRate);
    
    await prisma.task.update({
      where: { id: taskId },
      data: {
        currentErrorRate: finalErrorRate,
        status: TaskStatus.ERROR_RATE_EVALUATION,
        statusHistory: {
          create: {
            status: TaskStatus.ERROR_RATE_EVALUATION,
            remark: `加固后重新模拟完成，错误率: ${(finalErrorRate * 100).toFixed(4)}%`
          }
        }
      }
    });

    await checkAndPauseDeviceTypeIfNeeded(taskId);
  });
}

async function checkAndPauseDeviceTypeIfNeeded(taskId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId }
  });

  if (!task) return;

  const deviceInfo = task.deviceInfo ? 
    (typeof task.deviceInfo === 'string' ? JSON.parse(task.deviceInfo) : task.deviceInfo) 
    : null;
  
  const deviceType = deviceInfo?.type;
  if (!deviceType) return;

  const recentTasks = await prisma.task.findMany({
    where: {
      deviceInfo: {
        contains: deviceType
      },
      status: {
        in: [TaskStatus.COMPLETED, TaskStatus.ERROR_RATE_EVALUATION, TaskStatus.HARDENING_ITERATION]
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  const exceededCount = recentTasks.filter(t => 
    t.currentErrorRate !== null && 
    t.currentErrorRate > t.targetErrorRate * 1.5
  ).length;

  if (exceededCount >= 3) {
    const chiefScientists = await prisma.user.findMany({
      where: { role: 'chief_scientist' }
    });

    for (const scientist of chiefScientists) {
      await prisma.alert.create({
        data: {
          taskId,
          nodeId: 'system',
          nodeName: '系统监控',
          level: 'critical',
          message: `器件类型 ${deviceType} 连续 ${exceededCount} 次错误率超出目标值50%，已自动暂停该类型新任务创建`,
          acknowledged: false,
          timestamp: new Date()
        }
      });
    }
  }
}

export const getPendingApprovals = async (req: AuthRequest, res: Response) => {
  try {
    const userRole = req.user?.role;
    const userId = req.user?.id;

    let level: 1 | 2 = 1;
    if (userRole === 'chief_engineer') level = 2;
    if (userRole === 'radiation_engineer') level = 1;

    const approvals = await prisma.approval.findMany({
      where: {
        status: ApprovalStatus.PENDING,
        level
      },
      include: {
        task: {
          include: {
            createdBy: { select: { name: true } }
          }
        },
        approver: { select: { name: true } }
      },
      orderBy: { timestamp: 'desc' }
    });

    res.json({
      success: true,
      data: approvals
    });
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({
      success: false,
      error: '获取待审批列表失败'
    });
  }
};

export const submitApproval = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const { level, status, comments } = req.body;
    const userId = req.user?.id;

    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const approval = await prisma.approval.create({
      data: {
        taskId,
        level,
        approverId: userId!,
        status,
        comments
      }
    });

    if (status === ApprovalStatus.APPROVED) {
      if (level === 1) {
        await prisma.task.update({
          where: { id: taskId },
          data: {
            status: TaskStatus.ERROR_RATE_EVALUATION,
            statusHistory: {
              create: {
                status: TaskStatus.ERROR_RATE_EVALUATION,
                operatorId: userId,
                remark: '一级审批通过，等待二级审批'
              }
            }
          }
        });
      } else if (level === 2) {
        const needsHardeningIteration = task.currentErrorRate !== null && 
          task.currentErrorRate > task.targetErrorRate;

        if (needsHardeningIteration) {
          await applyHardeningAndRestartSimulation(taskId, userId);
        } else {
          await prisma.task.update({
            where: { id: taskId },
            data: {
              status: TaskStatus.COMPLETED,
              statusHistory: {
                create: {
                  status: TaskStatus.COMPLETED,
                  operatorId: userId,
                  remark: '二级审批通过，任务完成，已推送流片团队'
                }
              }
            }
          });

          const fabTeam = await prisma.user.findMany({
            where: { role: 'fab_team' }
          });
          for (const fab of fabTeam) {
            await prisma.alert.create({
              data: {
                taskId,
                nodeId: 'system',
                nodeName: '流程通知',
                level: 'warning',
                message: `任务 ${task.name} 已通过两级审批，准备流片`,
                acknowledged: false,
                timestamp: new Date()
              }
            });
          }
        }

        await checkAndPauseDeviceTypeIfNeeded(taskId);
      }
    } else if (status === ApprovalStatus.REJECTED) {
      await prisma.task.update({
        where: { id: taskId },
        data: {
          status: TaskStatus.ABNORMAL,
          statusHistory: {
            create: {
              status: TaskStatus.ABNORMAL,
              operatorId: userId,
              remark: `审批被驳回: ${comments}`
            }
          }
        }
      });
    }

    res.json({
      success: true,
      data: {
        approvalId: approval.id,
        message: '审批已提交'
      }
    });
  } catch (error) {
    console.error('Submit approval error:', error);
    res.status(500).json({
      success: false,
      error: '提交审批失败'
    });
  }
};

export const getApprovalHistory = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;

    const history = await prisma.approval.findMany({
      where: { taskId },
      include: {
        approver: { select: { name: true } }
      },
      orderBy: { timestamp: 'desc' }
    });

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Get approval history error:', error);
    res.status(500).json({
      success: false,
      error: '获取审批历史失败'
    });
  }
};

