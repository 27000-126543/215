
import { Response } from 'express';
import { PDFDocument, rgb, StandardFonts, PDFPage } from 'pdf-lib';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

function generateParticleTrackSVG(tracks: any[], width: number, height: number): string {
  const colorMap: Record<string, string> = {
    proton: '#4285F4',
    heavy_ion: '#EA4335',
    alpha: '#FBBC05',
    neutron: '#34A853',
    electron: '#9C27B0',
    gamma: '#00BCD4'
  };

  let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
  svgContent += `<rect width="${width}" height="${height}" fill="#0a1628"/>`;
  svgContent += `<rect x="10" y="10" width="${width - 20}" height="${height - 20}" fill="none" stroke="#1e3a5f" stroke-width="1"/>`;

  const scaleX = (width - 40) / 120;
  const scaleY = (height - 40) / 15;
  const offsetX = 20;
  const offsetY = 20;

  for (const track of tracks.slice(0, 50)) {
    const color = colorMap[track.particleType] || '#4285F4';
    const positions = Array.isArray(track.positions) ? track.positions : 
      (typeof track.positions === 'string' ? JSON.parse(track.positions) : []);
    
    if (positions.length < 2) continue;

    let pathD = '';
    for (let i = 0; i < positions.length; i++) {
      const pos = positions[i];
      const x = offsetX + pos.x * scaleX;
      const y = height - offsetY - pos.z * scaleY;
      pathD += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1) + ' ';
    }

    svgContent += `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.7"/>`;
    
    if (positions.length > 0) {
      const firstPos = positions[0];
      const x = offsetX + firstPos.x * scaleX;
      const y = height - offsetY - firstPos.z * scaleY;
      svgContent += `<circle cx="${x}" cy="${y}" r="3" fill="${color}"/>`;
    }
  }

  svgContent += `<text x="${width / 2}" y="25" text-anchor="middle" fill="#8ab4f8" font-size="12" font-family="Arial">粒子径迹分布图</text>`;
  svgContent += `<text x="30" y="${height - 10}" fill="#6b7280" font-size="9" font-family="Arial">X (μm)</text>`;
  svgContent += `<text x="10" y="${height / 2}" fill="#6b7280" font-size="9" font-family="Arial" transform="rotate(-90, 10, ${height / 2})">Z (μm)</text>`;
  
  svgContent += '</svg>';
  return svgContent;
}

function generateEnergyHeatmapSVG(depositions: any[], width: number, height: number): string {
  const gridSize = 20;
  const grid: number[][] = [];
  
  for (let i = 0; i < gridSize; i++) {
    grid[i] = [];
    for (let j = 0; j < gridSize; j++) {
      grid[i][j] = 0;
    }
  }

  for (const dep of depositions) {
    const xIdx = Math.min(gridSize - 1, Math.max(0, Math.floor((dep.positionX || dep.position?.x || 0) / 120 * gridSize)));
    const zIdx = Math.min(gridSize - 1, Math.max(0, Math.floor((dep.positionZ || dep.position?.z || 0) / 15 * gridSize)));
    grid[zIdx][xIdx] += (dep.energy || 0);
  }

  let maxEnergy = 0;
  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      maxEnergy = Math.max(maxEnergy, grid[i][j]);
    }
  }

  let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
  svgContent += `<rect width="${width}" height="${height}" fill="#0a1628"/>`;
  svgContent += `<rect x="10" y="10" width="${width - 20}" height="${height - 20}" fill="none" stroke="#1e3a5f" stroke-width="1"/>`;

  const cellWidth = (width - 40) / gridSize;
  const cellHeight = (height - 50) / gridSize;
  const offsetX = 20;
  const offsetY = 30;

  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      const intensity = maxEnergy > 0 ? grid[i][j] / maxEnergy : 0;
      const r = Math.floor(255 * intensity);
      const g = Math.floor(100 + 100 * (1 - intensity));
      const b = Math.floor(100 * (1 - intensity));
      const color = `rgb(${r},${g},${b})`;
      
      svgContent += `<rect x="${offsetX + j * cellWidth}" y="${offsetY + i * cellHeight}" 
        width="${cellWidth - 0.5}" height="${cellHeight - 0.5}" 
        fill="${color}" opacity="0.85"/>`;
    }
  }

  svgContent += `<text x="${width / 2}" y="20" text-anchor="middle" fill="#8ab4f8" font-size="12" font-family="Arial">能量沉积热力图 (X-Z平面)</text>`;
  
  for (let i = 0; i <= 4; i++) {
    const intensity = i / 4;
    const r = Math.floor(255 * intensity);
    const g = Math.floor(100 + 100 * (1 - intensity));
    const b = Math.floor(100 * (1 - intensity));
    const legendX = width - 80 + i * 15;
    svgContent += `<rect x="${legendX}" y="${height - 25}" width="12" height="12" fill="rgb(${r},${g},${b})"/>`;
  }
  svgContent += `<text x="${width - 85}" y="${height - 10}" fill="#6b7280" font-size="8" font-family="Arial">低</text>`;
  svgContent += `<text x="${width - 20}" y="${height - 10}" fill="#6b7280" font-size="8" font-family="Arial">高</text>`;

  svgContent += '</svg>';
  return svgContent;
}

function generateConvergenceChartSVG(records: any[], width: number, height: number): string {
  const padding = { top: 30, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const dataPoints = records.map((r, i) => ({
    iteration: i + 1,
    errorRate: r.errorRateAfter
  }));

  if (dataPoints.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#0a1628"/><text x="${width/2}" y="${height/2}" text-anchor="middle" fill="#6b7280">暂无数据</text></svg>`;
  }

  const maxY = Math.max(...dataPoints.map(d => d.errorRate)) * 1.2;
  const minY = 0;
  const maxX = dataPoints.length;

  let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
  svgContent += `<rect width="${width}" height="${height}" fill="#0a1628"/>`;

  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (chartHeight / 5) * i;
    const value = maxY - (maxY - minY) * (i / 5);
    svgContent += `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="#1e3a5f" stroke-width="0.5"/>`;
    svgContent += `<text x="${padding.left - 5}" y="${y + 3}" text-anchor="end" fill="#6b7280" font-size="9" font-family="Arial">${value.toExponential(1)}</text>`;
  }

  for (let i = 0; i < dataPoints.length; i++) {
    const x = padding.left + (chartWidth / Math.max(1, maxX - 1)) * i;
    svgContent += `<line x1="${x}" y1="${padding.top}" x2="${x}" y2="${height - padding.bottom}" stroke="#1e3a5f" stroke-width="0.5"/>`;
    svgContent += `<text x="${x}" y="${height - padding.bottom + 15}" text-anchor="middle" fill="#6b7280" font-size="9" font-family="Arial">${i + 1}</text>`;
  }

  let pathD = '';
  for (let i = 0; i < dataPoints.length; i++) {
    const x = padding.left + (chartWidth / Math.max(1, maxX - 1)) * i;
    const y = padding.top + chartHeight - ((dataPoints[i].errorRate - minY) / (maxY - minY)) * chartHeight;
    pathD += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1) + ' ';
  }
  svgContent += `<path d="${pathD}" fill="none" stroke="#4285F4" stroke-width="2"/>`;

  for (let i = 0; i < dataPoints.length; i++) {
    const x = padding.left + (chartWidth / Math.max(1, maxX - 1)) * i;
    const y = padding.top + chartHeight - ((dataPoints[i].errorRate - minY) / (maxY - minY)) * chartHeight;
    svgContent += `<circle cx="${x}" cy="${y}" r="4" fill="#4285F4"/>`;
  }

  svgContent += `<text x="${width / 2}" y="20" text-anchor="middle" fill="#8ab4f8" font-size="12" font-family="Arial">错误率收敛趋势</text>`;
  svgContent += `<text x="${width / 2}" y="${height - 8}" text-anchor="middle" fill="#6b7280" font-size="10" font-family="Arial">迭代次数</text>`;
  svgContent += `<text x="12" y="${height / 2}" fill="#6b7280" font-size="10" font-family="Arial" transform="rotate(-90, 12, ${height / 2})">错误率</text>`;

  svgContent += '</svg>';
  return svgContent;
}

async function svgToPngDataUri(svgString: string): Promise<Uint8Array> {
  const encoded = Buffer.from(svgString).toString('base64');
  return Buffer.from(encoded);
}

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
          take: 1,
          include: {
            particleTracks: { take: 100 },
            depositions: { take: 500 }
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

    const pdfDoc = await PDFDocument.create();
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let page = pdfDoc.addPage([600, 800]);
    let { width, height } = page.getSize();

    page.drawText('宇航电子器件辐射效应模拟报告', {
      x: 120,
      y: height - 50,
      size: 20,
      font: helveticaBoldFont,
      color: rgb(0.12, 0.25, 0.69)
    });

    page.drawRectangle({
      x: 50,
      y: height - 160,
      width: 500,
      height: 90,
      borderColor: rgb(0.12, 0.25, 0.69),
      borderWidth: 1,
      color: rgb(0.05, 0.1, 0.2)
    });

    page.drawText(`任务名称: ${task.name}`, {
      x: 60,
      y: height - 90,
      size: 11,
      font: helveticaFont,
      color: rgb(0.9, 0.9, 0.9)
    });

    page.drawText(`创建人: ${task.createdBy?.name || '未知'}`, {
      x: 60,
      y: height - 108,
      size: 11,
      font: helveticaFont,
      color: rgb(0.9, 0.9, 0.9)
    });

    page.drawText(`创建时间: ${task.createdAt.toLocaleDateString('zh-CN')}`, {
      x: 300,
      y: height - 90,
      size: 11,
      font: helveticaFont,
      color: rgb(0.9, 0.9, 0.9)
    });

    page.drawText(`当前状态: ${task.status}`, {
      x: 300,
      y: height - 108,
      size: 11,
      font: helveticaFont,
      color: rgb(0.9, 0.9, 0.9)
    });

    page.drawText(`目标错误率: ${task.targetErrorRate.toExponential(2)}`, {
      x: 60,
      y: height - 126,
      size: 11,
      font: helveticaFont,
      color: rgb(0.2, 0.9, 0.4)
    });

    page.drawText(`当前错误率: ${(task.currentErrorRate || 0).toExponential(2)}`, {
      x: 300,
      y: height - 126,
      size: 11,
      font: helveticaFont,
      color: task.currentErrorRate && task.currentErrorRate > task.targetErrorRate ? rgb(0.9, 0.3, 0.3) : rgb(0.2, 0.9, 0.4)
    });

    page.drawText(`迭代次数: ${task.iterations}`, {
      x: 60,
      y: height - 144,
      size: 11,
      font: helveticaFont,
      color: rgb(0.9, 0.9, 0.9)
    });

    const latestRun = task.simulationRuns[0];
    
    if (latestRun && latestRun.particleTracks.length > 0) {
      const trackSVG = generateParticleTrackSVG(latestRun.particleTracks, 500, 200);
      const trackPngBytes = Buffer.from(trackSVG);
      
      const trackImage = await pdfDoc.embedPng(trackPngBytes);
      page.drawImage(trackImage, {
        x: 50,
        y: height - 380,
        width: 500,
        height: 200
      });
    }

    if (latestRun && latestRun.depositions.length > 0) {
      const heatmapSVG = generateEnergyHeatmapSVG(latestRun.depositions, 500, 200);
      const heatmapPngBytes = Buffer.from(heatmapSVG);
      
      const heatmapImage = await pdfDoc.embedPng(heatmapPngBytes);
      page.drawImage(heatmapImage, {
        x: 50,
        y: height - 600,
        width: 500,
        height: 200
      });
    }

    page.drawText('第 1 页 / 共 2 页', {
      x: width / 2 - 30,
      y: 30,
      size: 9,
      font: helveticaFont,
      color: rgb(0.5, 0.5, 0.5)
    });

    page = pdfDoc.addPage([600, 800]);
    ({ width, height } = page.getSize());

    if (task.hardeningRecords.length > 0) {
      const convSVG = generateConvergenceChartSVG(task.hardeningRecords, 500, 220);
      const convPngBytes = Buffer.from(convSVG);
      
      const convImage = await pdfDoc.embedPng(convPngBytes);
      page.drawImage(convImage, {
        x: 50,
        y: height - 270,
        width: 500,
        height: 220
      });
    }

    let yOffset = height - 310;

    page.drawText('--- 器件结构 ---', {
      x: 50,
      y: yOffset,
      size: 13,
      font: helveticaBoldFont,
      color: rgb(0.54, 0.71, 0.97)
    });
    yOffset -= 25;

    task.deviceLayers.slice(0, 5).forEach((layer, index) => {
      page.drawText(`${index + 1}. ${layer.name} - 材料: ${layer.material}, 厚度: ${layer.thickness}μm`, {
        x: 60,
        y: yOffset,
        size: 10,
        font: helveticaFont,
        color: rgb(0.8, 0.8, 0.8)
      });
      yOffset -= 18;
    });
    yOffset -= 10;

    page.drawText('--- 敏感节点 ---', {
      x: 50,
      y: yOffset,
      size: 13,
      font: helveticaBoldFont,
      color: rgb(0.54, 0.71, 0.97)
    });
    yOffset -= 25;

    task.sensitiveNodes.slice(0, 5).forEach((node, index) => {
      page.drawText(`${index + 1}. ${node.name} - 阈值电荷: ${node.thresholdCharge}fC`, {
        x: 60,
        y: yOffset,
        size: 10,
        font: helveticaFont,
        color: rgb(0.8, 0.8, 0.8)
      });
      yOffset -= 18;
    });
    yOffset -= 10;

    page.drawText('--- 加固历史 ---', {
      x: 50,
      y: yOffset,
      size: 13,
      font: helveticaBoldFont,
      color: rgb(0.54, 0.71, 0.97)
    });
    yOffset -= 25;

    task.hardeningRecords.slice(0, 5).forEach((record, index) => {
      const improvement = ((record.errorRateBefore - record.errorRateAfter) / record.errorRateBefore * 100).toFixed(1);
      page.drawText(`迭代 ${record.iteration}: ${record.errorRateBefore.toExponential(2)} → ${record.errorRateAfter.toExponential(2)} (改善 ${improvement}%)`, {
        x: 60,
        y: yOffset,
        size: 10,
        font: helveticaFont,
        color: rgb(0.8, 0.8, 0.8)
      });
      yOffset -= 18;
    });

    page.drawText('第 2 页 / 共 2 页', {
      x: width / 2 - 30,
      y: 30,
      size: 9,
      font: helveticaFont,
      color: rgb(0.5, 0.5, 0.5)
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

