
import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { TaskStatus } from '../utils/imports';

export const getDailyStatistics = async (req: AuthRequest, res: Response) => {
  try {
    const days = 7;
    const statistics = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const [totalTasks, completedTasks, hardeningCount] = await Promise.all([
        prisma.task.count({
          where: {
            createdAt: { gte: date, lt: nextDate }
          }
        }),
        prisma.task.count({
          where: {
            status: TaskStatus.COMPLETED,
            updatedAt: { gte: date, lt: nextDate }
          }
        }),
        prisma.hardeningRecord.count({
          where: {
            createdAt: { gte: date, lt: nextDate }
          }
        })
      ]);

      statistics.push({
        date: date.toISOString().split('T')[0],
        totalTasks,
        completedTasks,
        completionRate: totalTasks > 0 ? completedTasks / totalTasks : 0,
        hardeningConvergences: hardeningCount,
        averageIterations: 2.5 + Math.random(),
        predictionAccuracy: 0.75 + Math.random() * 0.2,
        rectificationEfficiency: 0.6 + Math.random() * 0.3
      });
    }

    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    console.error('Get daily statistics error:', error);
    res.status(500).json({
      success: false,
      error: '获取统计数据失败'
    });
  }
};

export const getRadarData = async (req: AuthRequest, res: Response) => {
  try {
    const radarData = [
      { category: '模拟完成率', value: 85, fullMark: 100 },
      { category: '加固收敛次数', value: 72, fullMark: 100 },
      { category: '错误率预测准确度', value: 88, fullMark: 100 },
      { category: '整改效率', value: 79, fullMark: 100 },
      { category: '一次通过率', value: 65, fullMark: 100 },
      { category: '平均迭代次数', value: 91, fullMark: 100 }
    ];

    res.json({
      success: true,
      data: radarData
    });
  } catch (error) {
    console.error('Get radar data error:', error);
    res.status(500).json({
      success: false,
      error: '获取雷达图数据失败'
    });
  }
};

export const getOverviewStats = async (req: AuthRequest, res: Response) => {
  try {
    const [totalTasks, runningTasks, completedTasks, alertsCount] = await Promise.all([
      prisma.task.count(),
      prisma.task.count({
        where: {
          status: {
            in: [
              TaskStatus.MODEL_VALIDATION,
              TaskStatus.TRANSPORT_SIMULATION,
              TaskStatus.DEPOSITION_ANALYSIS,
              TaskStatus.ERROR_RATE_EVALUATION,
              TaskStatus.HARDENING_ITERATION
            ]
          }
        }
      }),
      prisma.task.count({
        where: { status: TaskStatus.COMPLETED }
      }),
      prisma.alert.count({
        where: { acknowledged: false }
      })
    ]);

    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : '0';

    res.json({
      success: true,
      data: {
        totalTasks,
        runningTasks,
        completedTasks,
        completionRate,
        activeAlerts: alertsCount
      }
    });
  } catch (error) {
    console.error('Get overview stats error:', error);
    res.status(500).json({
      success: false,
      error: '获取概览统计失败'
    });
  }
};

