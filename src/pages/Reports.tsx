
import { useState } from 'react';
import { FileText, Download, Filter, Eye, FileSpreadsheet, File as FileIcon } from 'lucide-react';
import { ParticleTypeLabels, TaskStatusLabels } from '../../shared';

interface ReportItem {
  id: string;
  taskId: string;
  taskName: string;
  particleType: string;
  status: string;
  errorRate: number;
  targetErrorRate: number;
  generatedAt: Date;
  generatedBy: string;
  hasPDF: boolean;
  hasCSV: boolean;
}

export default function Reports() {
  const [filterDevice, setFilterDevice] = useState('');
  const [filterRadiation, setFilterRadiation] = useState('');
  const [energyRange, setEnergyRange] = useState('all');

  const reports: ReportItem[] = [
    {
      id: 'r1',
      taskId: '1',
      taskName: 'SRAM_65nm_抗辐射评估',
      particleType: 'heavy_ion',
      status: 'completed',
      errorRate: 0.00085,
      targetErrorRate: 0.001,
      generatedAt: new Date(Date.now() - 86400000),
      generatedBy: '李工程师',
      hasPDF: true,
      hasCSV: true
    },
    {
      id: 'r2',
      taskId: '2',
      taskName: 'MCU_28nm_重离子测试',
      particleType: 'proton',
      status: 'completed',
      errorRate: 0.00055,
      targetErrorRate: 0.001,
      generatedAt: new Date(Date.now() - 172800000),
      generatedBy: '王工程师',
      hasPDF: true,
      hasCSV: true
    },
    {
      id: 'r3',
      taskId: '3',
      taskName: 'FPGA_16nm_质子辐照',
      particleType: 'neutron',
      status: 'hardening_iteration',
      errorRate: 0.0012,
      targetErrorRate: 0.001,
      generatedAt: new Date(Date.now() - 259200000),
      generatedBy: '张工程师',
      hasPDF: false,
      hasCSV: true
    },
  ];

  const filteredReports = reports.filter(r => {
    if (filterDevice && !r.taskName.toLowerCase().includes(filterDevice.toLowerCase())) return false;
    if (filterRadiation && r.particleType !== filterRadiation) return false;
    return true;
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <FileText className="w-7 h-7 text-cyan-400" />
            报告导出中心
          </h1>
          <p className="text-gray-400 text-sm mt-1">生成综合PDF报告，导出原始沉积数据和错误率统计</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">报告总数</p>
              <p className="text-2xl font-bold text-white mt-1">{reports.length}</p>
            </div>
            <div className="p-3 bg-cyan-500/20 rounded-lg">
              <FileText className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">PDF报告</p>
              <p className="text-2xl font-bold text-white mt-1">
                {reports.filter(r => r.hasPDF).length}
              </p>
            </div>
            <div className="p-3 bg-red-500/20 rounded-lg">
              <FileIcon className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">CSV数据</p>
              <p className="text-2xl font-bold text-white mt-1">
                {reports.filter(r => r.hasCSV).length}
              </p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <FileSpreadsheet className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">达标率</p>
              <p className="text-2xl font-bold text-green-400 mt-1">
                {Math.round(reports.filter(r => r.errorRate <= r.targetErrorRate).length / reports.length * 100)}%
              </p>
            </div>
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <CheckCircle className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-xl p-4 mb-6 glow-border">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-gray-300 text-sm">筛选：</span>
          </div>
          
          <input
            type="text"
            placeholder="器件名称..."
            value={filterDevice}
            onChange={(e) => setFilterDevice(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500/50 w-40"
          />

          <select
            value={filterRadiation}
            onChange={(e) => setFilterRadiation(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500/50"
          >
            <option value="" className="bg-gray-900">全部辐射源</option>
            {Object.entries(ParticleTypeLabels).map(([value, label]) => (
              <option key={value} value={value} className="bg-gray-900">
                {label}
              </option>
            ))}
          </select>

          <select
            value={energyRange}
            onChange={(e) => setEnergyRange(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500/50"
          >
            <option value="all" className="bg-gray-900">全部能量范围</option>
            <option value="low" className="bg-gray-900">低能 (≤10 MeV)</option>
            <option value="medium" className="bg-gray-900">中能 (10-100 MeV)</option>
            <option value="high" className="bg-gray-900">高能 (≥100 MeV)</option>
          </select>
        </div>
      </div>

      <div className="glass-panel rounded-xl overflow-hidden glow-border">
        <table className="w-full">
          <thead className="border-b border-white/10">
            <tr>
              <th className="text-left text-gray-400 text-sm font-medium px-6 py-4">任务名称</th>
              <th className="text-left text-gray-400 text-sm font-medium px-6 py-4">辐射源</th>
              <th className="text-left text-gray-400 text-sm font-medium px-6 py-4">状态</th>
              <th className="text-left text-gray-400 text-sm font-medium px-6 py-4">错误率</th>
              <th className="text-left text-gray-400 text-sm font-medium px-6 py-4">生成时间</th>
              <th className="text-left text-gray-400 text-sm font-medium px-6 py-4">生成者</th>
              <th className="text-left text-gray-400 text-sm font-medium px-6 py-4">格式</th>
              <th className="text-right text-gray-400 text-sm font-medium px-6 py-4">操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map(report => (
              <tr key={report.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-white font-medium">{report.taskName}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="text-gray-300">
                    {ParticleTypeLabels[report.particleType as keyof typeof ParticleTypeLabels]}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                    {TaskStatusLabels[report.status as keyof typeof TaskStatusLabels]}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <p className={`font-medium ${
                    report.errorRate <= report.targetErrorRate ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {report.errorRate.toExponential(2)}
                  </p>
                  <p className="text-gray-500 text-xs">目标: {report.targetErrorRate.toExponential(2)}</p>
                </td>
                <td className="px-6 py-4 text-gray-300 text-sm">
                  {new Date(report.generatedAt).toLocaleDateString('zh-CN')}
                </td>
                <td className="px-6 py-4 text-gray-300 text-sm">
                  {report.generatedBy}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {report.hasPDF && (
                      <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded">PDF</span>
                    )}
                    {report.hasCSV && (
                      <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded">CSV</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors" title="预览">
                      <Eye className="w-4 h-4 text-gray-400" />
                    </button>
                    {report.hasPDF && (
                      <button className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors" title="下载PDF">
                        <Download className="w-4 h-4 text-red-400" />
                      </button>
                    )}
                    {report.hasCSV && (
                      <button className="p-2 rounded-lg bg-green-500/10 hover:bg-green-500/20 transition-colors" title="下载CSV">
                        <Download className="w-4 h-4 text-green-400" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CheckCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
