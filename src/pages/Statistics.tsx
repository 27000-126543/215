
import { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, AreaChart, Area } from 'recharts';
import { BarChart3, TrendingUp, Activity, Target, Zap, Clock, AlertTriangle } from 'lucide-react';

export default function Statistics() {
  const [timeRange, setTimeRange] = useState('7d');

  const radarData = [
    { category: '模拟完成率', value: 85, fullMark: 100 },
    { category: '加固收敛次数', value: 72, fullMark: 100 },
    { category: '错误率预测准确度', value: 88, fullMark: 100 },
    { category: '整改效率', value: 68, fullMark: 100 },
    { category: '审批及时率', value: 92, fullMark: 100 },
    { category: '资源利用率', value: 75, fullMark: 100 },
  ];

  const dailyStats = [
    { date: '06-01', completed: 12, total: 15, convergence: 8, accuracy: 85 },
    { date: '06-02', completed: 8, total: 10, convergence: 5, accuracy: 82 },
    { date: '06-03', completed: 15, total: 18, convergence: 10, accuracy: 88 },
    { date: '06-04', completed: 10, total: 12, convergence: 7, accuracy: 90 },
    { date: '06-05', completed: 18, total: 20, convergence: 12, accuracy: 87 },
    { date: '06-06', completed: 14, total: 16, convergence: 9, accuracy: 83 },
    { date: '06-07', completed: 20, total: 22, convergence: 14, accuracy: 91 },
  ];

  const errorRateTrend = [
    { date: '06-01', avgErrorRate: 0.0025, target: 0.001 },
    { date: '06-02', avgErrorRate: 0.0022, target: 0.001 },
    { date: '06-03', avgErrorRate: 0.0018, target: 0.001 },
    { date: '06-04', avgErrorRate: 0.0015, target: 0.001 },
    { date: '06-05', avgErrorRate: 0.0012, target: 0.001 },
    { date: '06-06', avgErrorRate: 0.0010, target: 0.001 },
    { date: '06-07', avgErrorRate: 0.0009, target: 0.001 },
  ];

  const deviceTypeStats = [
    { type: 'SRAM', count: 45, successRate: 82 },
    { type: 'MCU', count: 32, successRate: 78 },
    { type: 'FPGA', count: 28, successRate: 85 },
    { type: 'ADC/DAC', count: 18, successRate: 75 },
    { type: '其他', count: 12, successRate: 70 },
  ];

  const summaryStats = [
    { label: '总模拟任务数', value: '135', icon: Activity, color: 'text-cyan-400', bgColor: 'bg-cyan-500/20' },
    { label: '平均完成率', value: '85%', icon: Target, color: 'text-green-400', bgColor: 'bg-green-500/20' },
    { label: '平均迭代次数', value: '3.2', icon: Zap, color: 'text-yellow-400', bgColor: 'bg-yellow-500/20' },
    { label: '平均整改时间', value: '2.5天', icon: Clock, color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-cyan-400" />
            统计看板
          </h1>
          <p className="text-gray-400 text-sm mt-1">每日自动统计，生成雷达图性能看板和整改效率分析</p>
        </div>

        <div className="flex gap-2">
          {['7d', '30d', '90d', '1y'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                timeRange === range
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
              }`}
            >
              {range === '7d' ? '近7天' : range === '30d' ? '近30天' : range === '90d' ? '近90天' : '近1年'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {summaryStats.map((stat, index) => (
          <div key={index} className="glass-panel rounded-xl p-4 glow-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-panel rounded-xl p-6 glow-border">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-cyan-400" />
            综合性能雷达图
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Radar
                  name="性能指标"
                  dataKey="value"
                  stroke="#06b6d4"
                  fill="#06b6d4"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-6 glow-border">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-400" />
            每日模拟完成统计
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend />
                <Bar dataKey="completed" name="已完成" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" name="总任务" fill="#334155" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-panel rounded-xl p-6 glow-border">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            平均错误率趋势
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={errorRateTrend}>
                <defs>
                  <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => v.toExponential(1)} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: number) => [value.toExponential(3), '平均错误率']}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="avgErrorRate"
                  name="实际平均错误率"
                  stroke="#a78bfa"
                  fill="url(#colorError)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="目标错误率"
                  stroke="#22c55e"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-6 glow-border">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            器件类型分布统计
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deviceTypeStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="type" type="category" stroke="#64748b" fontSize={12} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Legend />
                <Bar dataKey="count" name="任务数量" fill="#06b6d4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-xl p-6 glow-border">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-400" />
          整改效率分析
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <h3 className="text-white font-medium mb-3">加固收敛次数分布</h3>
            <div className="space-y-3">
              {[
                { range: '1次迭代', count: 45, percent: 33 },
                { range: '2-3次迭代', count: 62, percent: 46 },
                { range: '4-5次迭代', count: 22, percent: 16 },
                { range: '5次以上', count: 6, percent: 4 },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">{item.range}</span>
                    <span className="text-white">{item.count} ({item.percent}%)</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <h3 className="text-white font-medium mb-3">错误率预测准确度</h3>
            <div className="text-center py-4">
              <div className="text-5xl font-bold text-green-400">88%</div>
              <p className="text-gray-400 text-sm mt-2">平均预测准确度</p>
            </div>
            <div className="space-y-2 mt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">高置信度预测</span>
                <span className="text-green-400">92%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">中置信度预测</span>
                <span className="text-yellow-400">85%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">低置信度预测</span>
                <span className="text-red-400">72%</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <h3 className="text-white font-medium mb-3">关键指标</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">平均整改周期</span>
                <span className="text-white font-medium">2.5 天</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">最短整改周期</span>
                <span className="text-green-400 font-medium">0.5 天</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">最长整改周期</span>
                <span className="text-red-400 font-medium">7 天</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">一次通过率</span>
                <span className="text-cyan-400 font-medium">33%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">审批平均耗时</span>
                <span className="text-white font-medium">4.2 小时</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
