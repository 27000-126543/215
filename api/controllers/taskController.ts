
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { 
  CreateTaskRequest, 
  ApiResponse, 
  TaskStatus,
  SimulationTask,
  generateMockDeviceLayers,
  generateMockSensitiveNodes
} from '../utils/imports';

export const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const where: any = {};
    if (status) {
      where.status = status as string;
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        createdBy: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    });

    const total = await prisma.task.count({ where });

    const formattedTasks: SimulationTask[] = tasks.map(task => ({
      id: task.id,
      name: task.name,
      description: task.description || '',
      status: task.status as TaskStatus,
      createdBy: task.createdById,
      creatorName: task.createdBy?.name,
      iterations: task.iterations,
      currentIteration: task.currentIteration,
      errorRate: task.currentErrorRate ?? undefined,
      targetErrorRate: task.targetErrorRate,
      hardeningHistory: [],
      statusHistory: [],
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      radiationParams: task.radiationParams as any,
      deviceInfo: task.deviceInfo as any
    }));

    res.json({
      success: true,
      data: {
        tasks: formattedTasks,
        total,
        page: Number(page),
        limit: Number(limit)
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      error: '获取任务列表失败'
    });
  }
};

export const getTaskById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        createdBy: { select: { name: true } },
        deviceLayers: true,
        sensitiveNodes: true,
        hardeningRecords: {
          include: { measures: true },
          orderBy: { iteration: 'asc' }
        },
        statusHistory: true,
        simulationRuns: {
          orderBy: { iteration: 'desc' },
          take: 5
        },
        alerts: {
          orderBy: { timestamp: 'desc' },
          take: 10
        },
        approvals: {
          include: { approver: { select: { name: true } } }
        }
      }
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const formattedTask: SimulationTask = {
      id: task.id,
      name: task.name,
      description: task.description || '',
      status: task.status as TaskStatus,
      createdBy: task.createdById,
      creatorName: task.createdBy?.name,
      iterations: task.iterations,
      currentIteration: task.currentIteration,
      errorRate: task.currentErrorRate ?? undefined,
      targetErrorRate: task.targetErrorRate,
      radiationParams: task.radiationParams as any,
      deviceInfo: task.deviceInfo as any,
      layoutFilePath: task.layoutFilePath || undefined,
      modelFilePath: task.modelFilePath || undefined,
      hardeningHistory: task.hardeningRecords.map(record => ({
        id: record.id,
        iteration: record.iteration,
        timestamp: record.createdAt,
        measures: record.measures.map(m => ({
          id: m.id,
          type: m.type as any,
          parameters: m.parameters as any,
          description: m.description || ''
        })),
        errorRateBefore: record.errorRateBefore,
        errorRateAfter: record.errorRateAfter,
        improvement: record.errorRateBefore - record.errorRateAfter,
        reviewedBy: record.reviewedById || ''
      })),
      statusHistory: task.statusHistory.map(sh => ({
        id: sh.id,
        status: sh.status as TaskStatus,
        timestamp: sh.timestamp,
        operator: sh.operatorId || '',
        remark: sh.remark || ''
      })),
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    };

    res.json({
      success: true,
      data: formattedTask
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      error: '获取任务详情失败'
    });
  }
};

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, targetErrorRate, radiationParams, deviceType }: CreateTaskRequest & { deviceType?: string } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: '未认证'
      });
    }

    const actualDeviceType = deviceType || 'CMOS-Inverter';

    const recentTasks = await prisma.task.findMany({
      where: {
        deviceInfo: {
          contains: actualDeviceType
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
      t.targetErrorRate !== null &&
      t.currentErrorRate > t.targetErrorRate * 1.5
    ).length;

    if (exceededCount >= 3) {
      return res.status(403).json({
        success: false,
        error: `器件类型 ${actualDeviceType} 已被暂停：连续 ${exceededCount} 次错误率超出目标值50%，请联系首席科学家评估`
      });
    }

    const taskId = uuidv4();
    const layers = generateMockDeviceLayers(taskId);
    const nodes = generateMockSensitiveNodes(taskId);

    const deviceInfo = {
      name: name,
      type: actualDeviceType,
      technologyNode: 65,
      layers,
      sensitiveNodes: nodes
    };

    const task = await prisma.task.create({
      data: {
        id: taskId,
        name,
        description,
        targetErrorRate,
        radiationParams: radiationParams as any,
        createdById: userId,
        deviceInfo: deviceInfo as any,
        statusHistory: {
          create: {
            status: TaskStatus.PENDING_SUBMISSION,
            remark: '任务创建'
          }
        },
        deviceLayers: {
          create: layers.map(layer => ({
            name: layer.name,
            material: layer.material,
            thickness: layer.thickness,
            geometry: layer.geometry,
            orderIndex: layer.orderIndex
          }))
        },
        sensitiveNodes: {
          create: nodes.map(node => ({
            name: node.name,
            positionX: node.position.x,
            positionY: node.position.y,
            positionZ: node.position.z,
            thresholdCharge: node.thresholdCharge
          }))
        }
      },
      include: {
        createdBy: { select: { name: true } }
      }
    });

    res.status(201).json({
      success: true,
      data: {
        id: task.id,
        name: task.name,
        status: task.status,
        message: '任务创建成功'
      }
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      error: '创建任务失败'
    });
  }
};

export const updateTaskStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, remark } = req.body;
    const userId = req.user?.id;

    const task = await prisma.task.findUnique({ where: { id } });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        status,
        statusHistory: {
          create: {
            status,
            operatorId: userId,
            remark
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        id: updatedTask.id,
        status: updatedTask.status,
        message: '状态更新成功'
      }
    });
  } catch (error) {
    console.error('Update task status error:', error);
    res.status(500).json({
      success: false,
      error: '更新任务状态失败'
    });
  }
};

export const uploadLayout = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '未上传文件'
      });
    }

    const filePath = `/uploads/${req.file.filename}`;

    await prisma.task.update({
      where: { id },
      data: {
        layoutFilePath: filePath,
        status: TaskStatus.MODEL_VALIDATION,
        statusHistory: {
          create: {
            status: TaskStatus.MODEL_VALIDATION,
            operatorId: req.user?.id,
            remark: '上传版图文件，开始模型校验'
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        filePath,
        message: '文件上传成功'
      }
    });
  } catch (error) {
    console.error('Upload layout error:', error);
    res.status(500).json({
      success: false,
      error: '文件上传失败'
    });
  }
};

