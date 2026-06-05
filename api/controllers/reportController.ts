
import { Response } from 'express';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const generateReport = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        createdBy: { select: { name: true } },
        deviceLayers: true,
        sensitiveNodes: true,
        hardeningRecords: {
          include: { measures: true },
          orderBy: { iteration: 'asc' }
        },
        simulationRuns: {
          where: { status: 'completed' },
          orderBy: { iteration: 'desc' },
          take: 1
        }
      }
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const pdfDoc = await PDFDocument.create();
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const page = pdfDoc.addPage([600, 800]);
    const { width, height } = page.getSize();

    page.drawText('宇航电子器件辐射效应模拟报告', {
      x: 100,
      y: height - 50,
      size: 20,
      font: helveticaBoldFont,
      color: rgb(0.12, 0.25, 0.69)
    });

    page.drawText(`任务名称: ${task.name}`, {
      x: 50,
      y: height - 100,
      size: 12,
      font: helveticaFont
    });

    page.drawText(`创建人: ${task.createdBy?.name || '未知'}`, {
      x: 50,
      y: height - 120,
      size: 12,
      font: helveticaFont
    });

    page.drawText(`创建时间: ${task.createdAt.toLocaleDateString('zh-CN')}`, {
      x: 50,
      y: height - 140,
      size: 12,
      font: helveticaFont
    });

    page.drawText(`当前状态: ${task.status}`, {
      x: 50,
      y: height - 160,
      size: 12,
      font: helveticaFont
    });

    page.drawText(`目标错误率: ${task.targetErrorRate}`, {
      x: 50,
      y: height - 180,
      size: 12,
      font: helveticaFont
    });

    page.drawText(`当前错误率: ${task.currentErrorRate?.toFixed(6) || 'N/A'}`, {
      x: 50,
      y: height - 200,
      size: 12,
      font: helveticaFont
    });

    page.drawText(`迭代次数: ${task.iterations}`, {
      x: 50,
      y: height - 220,
      size: 12,
      font: helveticaFont
    });

    page.drawText('--- 器件结构 ---', {
      x: 50,
      y: height - 260,
      size: 14,
      font: helveticaBoldFont
    });

    let yOffset = height - 290;
    task.deviceLayers.forEach((layer, index) => {
      page.drawText(`${index + 1}. ${layer.name} - 材料: ${layer.material}, 厚度: ${layer.thickness}um`, {
        x: 60,
        y: yOffset,
        size: 10,
        font: helveticaFont
      });
      yOffset -= 20;
    });

    page.drawText('--- 敏感节点 ---', {
      x: 50,
      y: yOffset - 20,
      size: 14,
      font: helveticaBoldFont
    });

    yOffset -= 50;
    task.sensitiveNodes.forEach((node, index) => {
      page.drawText(`${index + 1}. ${node.name} - 阈值电荷: ${node.thresholdCharge}fC`, {
        x: 60,
        y: yOffset,
        size: 10,
        font: helveticaFont
      });
      yOffset -= 20;
    });

    page.drawText('--- 加固历史 ---', {
      x: 50,
      y: yOffset - 20,
      size: 14,
      font: helveticaBoldFont
    });

    yOffset -= 50;
    task.hardeningRecords.forEach((record, index) => {
      page.drawText(`迭代 ${record.iteration}: 错误率 ${record.errorRateBefore.toFixed(6)} → ${record.errorRateAfter.toFixed(6)}`, {
        x: 60,
        y: yOffset,
        size: 10,
        font: helveticaFont
      });
      yOffset -= 20;
    });

    const pdfBytes = await pdfDoc.save();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="report_${taskId}.pdf"`);
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({
      success: false,
      error: '生成报告失败'
    });
  }
};

export const exportRawData = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const { format = 'json' } = req.query;

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        simulationRuns: {
          where: { status: 'completed' },
          include: {
            particleTracks: true,
            depositions: true
          }
        }
      }
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: '任务不存在'
      });
    }

    const exportData = {
      taskId: task.id,
      taskName: task.name,
      radiationParams: task.radiationParams,
      simulationRuns: task.simulationRuns.map(run => ({
        iteration: run.iteration,
        particleCount: run.particleCount,
        duration: run.duration,
        particleTracks: run.particleTracks,
        depositions: run.depositions
      }))
    };

    if (format === 'csv') {
      let csv = 'Iteration,ParticleType,InitialEnergy,PositionX,PositionY,PositionZ,Energy\n';
      
      task.simulationRuns.forEach(run => {
        run.depositions.forEach(dep => {
          csv += `${run.iteration},,,${dep.positionX},${dep.positionY},${dep.positionZ},${dep.energy}\n`;
        });
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="data_${taskId}.csv"`);
      res.send(csv);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="data_${taskId}.json"`);
      res.json(exportData);
    }
  } catch (error) {
    console.error('Export raw data error:', error);
    res.status(500).json({
      success: false,
      error: '导出数据失败'
    });
  }
};

