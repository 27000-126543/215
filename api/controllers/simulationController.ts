
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { 
  TaskStatus,
  runMonteCarloSimulation,
  generateMockParticleTracks,
  generateMockEnergyDepositions
} from '../utils/imports';

export const startSimulation = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const task = await prisma.task.findUnique({
      where: { id },
      include: { sensitiveNodes: true }
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const newIteration = task.iterations + 1;

    const simulationRun = await prisma.simulationRun.create({
      data: {
        taskId: id,
        iteration: newIteration,
        status: 'running',
        startedAt: new Date()
      }
    });

    await prisma.task.update({
      where: { id },
      data: {
        status: TaskStatus.TRANSPORT_SIMULATION,
        iterations: newIteration,
        currentIteration: newIteration,
        statusHistory: {
          create: {
            status: TaskStatus.TRANSPORT_SIMULATION,
            operatorId: userId,
            remark: `开始第 ${newIteration} 次蒙特卡洛输运模拟`
          }
        }
      }
    });

    const taskData = await prisma.task.findUnique({
      where: { id },
      include: { deviceLayers: true, sensitiveNodes: true }
    });
    
    const radParams = taskData?.radiationParams ? 
      (typeof taskData.radiationParams === 'string' ? JSON.parse(taskData.radiationParams) : taskData.radiationParams) 
      : undefined;
    
    runMonteCarloSimulation(
      id, 
      (progress) => {
        console.log(`Simulation progress: ${progress}%`);
      },
      radParams,
      undefined,
      taskData?.deviceLayers as any,
      taskData?.sensitiveNodes?.map((n: any) => ({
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

      await prisma.task.update({
        where: { id },
        data: {
          currentErrorRate: errorRate,
          status: TaskStatus.DEPOSITION_ANALYSIS,
          statusHistory: {
            create: {
              status: TaskStatus.DEPOSITION_ANALYSIS,
              remark: `模拟完成，错误率: ${(errorRate * 100).toFixed(4)}%`
            }
          }
        }
      });
    });

    res.json({
      success: true,
      data: {
        simulationRunId: simulationRun.id,
        iteration: newIteration,
        message: '模拟已启动'
      }
    });
  } catch (error) {
    console.error('Start simulation error:', error);
    res.status(500).json({
      success: false,
      error: '启动模拟失败'
    });
  }
};

export const getSimulationResults = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;

    const simulationRuns = await prisma.simulationRun.findMany({
      where: { taskId, status: 'completed' },
      orderBy: { iteration: 'desc' },
      take: 5
    });

    const latestRun = simulationRuns[0];
    let tracks: any[] = [];
    let depositions: any[] = [];

    if (latestRun) {
      [tracks, depositions] = await Promise.all([
        prisma.particleTrack.findMany({
          where: { simulationRunId: latestRun.id },
          take: 100
        }),
        prisma.energyDeposition.findMany({
          where: { simulationRunId: latestRun.id },
          take: 500
        })
      ]);
    } else {
      tracks = generateMockParticleTracks(50);
      depositions = generateMockEnergyDepositions(200);
    }

    res.json({
      success: true,
      data: {
        simulationRuns,
        tracks,
        depositions
      }
    });
  } catch (error) {
    console.error('Get simulation results error:', error);
    res.status(500).json({
      success: false,
      error: '获取模拟结果失败'
    });
  }
};

export const getMonitorData = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        sensitiveNodes: true,
        alerts: {
          where: { acknowledged: false },
          orderBy: { timestamp: 'desc' }
        }
      }
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const nodeData = task.sensitiveNodes.map(node => {
      const currentCharge = (Math.random() * 2) + 0.1;
      const ratio = currentCharge / node.thresholdCharge;
      let alertLevel: 'normal' | 'warning' | 'danger' = 'normal';
      if (ratio > 0.9) alertLevel = 'danger';
      else if (ratio > 0.7) alertLevel = 'warning';

      return {
        ...node,
        currentCharge,
        alertLevel
      };
    });

    res.json({
      success: true,
      data: {
        taskStatus: task.status,
        currentErrorRate: task.currentErrorRate,
        targetErrorRate: task.targetErrorRate,
        nodes: nodeData,
        alerts: task.alerts,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Get monitor data error:', error);
    res.status(500).json({
      success: false,
      error: '获取监控数据失败'
    });
  }
};

export const acknowledgeAlert = async (req: AuthRequest, res: Response) => {
  try {
    const { alertId } = req.params;
    const userId = req.user?.id;

    await prisma.alert.update({
      where: { id: alertId },
      data: {
        acknowledged: true,
        acknowledgedById: userId
      }
    });

    res.json({
      success: true,
      message: '预警已确认'
    });
  } catch (error) {
    console.error('Acknowledge alert error:', error);
    res.status(500).json({
      success: false,
      error: '确认预警失败'
    });
  }
};

