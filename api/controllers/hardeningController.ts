
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { 
  TaskStatus,
  HardeningMeasureType
} from '../utils/imports';

export const getRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    const { deviceType, radiationSource } = req.query;

    const where: any = {};
    if (deviceType) where.deviceType = deviceType as string;
    if (radiationSource) where.radiationSource = radiationSource as string;

    const recommendations = await prisma.recommendation.findMany({
      where,
      orderBy: { confidence: 'desc' },
      take: 10
    });

    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({
      success: false,
      error: '获取推荐方案失败'
    });
  }
};

export const applyHardeningMeasures = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const { measures, reviewed } = req.body;
    const userId = req.user?.id;

    const task = await prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const errorRateBefore = task.currentErrorRate || 0.01;
    const errorRateAfter = Math.max(0.0001, errorRateBefore * (0.4 + Math.random() * 0.4));

    const hardeningRecord = await prisma.hardeningRecord.create({
      data: {
        taskId,
        iteration: task.iterations,
        errorRateBefore,
        errorRateAfter,
        reviewedById: reviewed ? userId : null,
        measures: {
          create: measures.map((m: any) => ({
            type: m.type,
            parameters: m.parameters,
            description: m.description
          }))
        }
      },
      include: { measures: true }
    });

    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.HARDENING_ITERATION,
        statusHistory: {
          create: {
            status: TaskStatus.HARDENING_ITERATION,
            operatorId: userId,
            remark: `应用加固措施，错误率从 ${(errorRateBefore * 100).toFixed(4)}% 降至 ${(errorRateAfter * 100).toFixed(4)}%`
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        recordId: hardeningRecord.id,
        errorRateBefore,
        errorRateAfter,
        improvement: errorRateBefore - errorRateAfter,
        message: '加固措施已应用'
      }
    });
  } catch (error) {
    console.error('Apply hardening measures error:', error);
    res.status(500).json({
      success: false,
      error: '应用加固措施失败'
    });
  }
};

export const getHardeningHistory = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;

    const history = await prisma.hardeningRecord.findMany({
      where: { taskId },
      include: { measures: true },
      orderBy: { iteration: 'asc' }
    });

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Get hardening history error:', error);
    res.status(500).json({
      success: false,
      error: '获取加固历史失败'
    });
  }
};

