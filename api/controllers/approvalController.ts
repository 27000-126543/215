
import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { 
  TaskStatus,
  ApprovalStatus
} from '../utils/imports';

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

