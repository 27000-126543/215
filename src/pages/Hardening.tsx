
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Zap, Plus, Check, RefreshCw, TrendingDown, History, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { HardeningMeasureType, HardeningMeasureTypeLabels } from '../../shared';

export default function Hardening() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [selectedMeasures, setSelectedMeasures] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('current');

  const tasks = [
    { id: '1', name: 'SRAM_65nm_抗辐射评估', errorRate: 0.0015, targetErrorRate: 0.001 },
    { id: '2', name: 'MCU_28nm_重离子测试', errorRate: 0.0008, targetErrorRate: 0.001 },
  ];

  const activeTask = tasks.find(t => t.id === taskId) || tasks[0];

  const availableMeasures = [
    {
      id: 'm1',
      type: HardeningMeasureType.GUARD_RING,
      name: '添加抗辐射保护环',
      description: '在敏感节点周围增加P+保护环，减少电荷收集',
      estimatedImprovement: 25,
      complexity: 'medium',
      cost: 'medium'
    },
    {
      id: 'm2',
      type: HardeningMeasureType.ISOLATION_TRENCH,
      name: '增加隔离沟槽',
      description: '通过深沟槽隔离减少相邻器件间的电荷共享',
      estimatedImprovement: 35,
      complexity: 'high',
      cost: 'high'
    },
    {
      id: 'm3',
      type: HardeningMeasureType.DOPING_ADJUSTMENT,
      name: '掺杂浓度调整',
      description: '优化阱区掺杂分布，降低单粒子效应敏感性',
      estimatedImprovement: 15,
      complexity: 'low',
      cost: 'low'
    },
    {
      id: 'm4',
      type: HardeningMeasureType.LAYOUT_SPACING,
      name: '增加版图间距',
      description: '扩大敏感节点间距，减少多重单元翻转概率',
      estimatedImprovement: 20,
      complexity: 'low',
      cost: 'medium'
    },
  ];

  const hardeningHistory = [
    {
      iteration: 1,
      date: '2024-01-15',
      errorRateBefore: 0.005,
      errorRateAfter: 0.0025,
      improvement: 50,
      measures: ['添加抗辐射保护环', '掺杂浓度调整'],
      reviewedBy: '张工程师'
    },
    {
      iteration: 2,
      date: '2024-01-20',
      errorRateBefore: 0.0025,
      errorRateAfter: 0.0015,
      improvement: 40,
      measures: ['增加版图间距'],
      reviewedBy: '李总师'
    },
  ];

  const convergenceData = [
    { iteration: 0, errorRate: 0.005, target: 0.001 },
    { iteration: 1, errorRate: 0.0025, target: 0.001 },
    { iteration: 2, errorRate: 0.0015, target: 0.001 },
    { iteration: 3, errorRate: 0.0012, target: 0.001 },
    { iteration: 4, errorRate: 0.00095, target: 0.001 },
  ];

  const toggleMeasure = (measureId: string) => {
    setSelectedMeasures(prev =>
      prev.includes(measureId)
        ? prev.filter(id => id !== measureId)
        : [...prev, measureId]
    );
  };

  const totalImprovement = selectedMeasures.reduce((sum, id) => {
    const measure = availableMeasures.find(m => m.id === id);
    return sum + (measure?.estimatedImprovement || 0);
  }, 0);

  const estimatedErrorRate = activeTask.errorRate * (1 - totalImprovement / 100);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(taskId ? `/tasks/${taskId}` : '/tasks')}
            className="p-2 rounded-lg glass-panel hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">加固优化中心</h1>
            <p className="text-gray-400 text-sm mt-1">智能推荐加固方案，迭代优化器件抗辐射性能</p>
          </div>
        </div>

        {selectedMeasures.length > 0 && (
          <button className="btn-primary px-6 py-2 rounded-lg text-white flex items-center gap-2">
            <Plus className="w-4 h-4" />
            应用选中方案
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">当前错误率</p>
              <p className="text-2xl font-bold text-white mt-1">{activeTask.errorRate.toExponential(2)}</p>
            </div>
            <div className="p-3 bg-red-500/20 rounded-lg">
              <TrendingDown className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">目标错误率</p>
              <p className="text-2xl font-bold text-white mt-1">{activeTask.targetErrorRate.toExponential(2)}</p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <Check className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">已完成迭代</p>
              <p className="text-2xl font-bold text-white mt-1">{hardeningHistory.length}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <History className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">预计优化后</p>
              <p className={`text-2xl font-bold mt-1 ${
                estimatedErrorRate <= activeTask.targetErrorRate ? 'text-green-400' : 'text-yellow-400'
              }`}>
                {estimatedErrorRate.toExponential(2)}
              </p>
            </div>
            <div className="p-3 bg-cyan-500/20 rounded-lg">
              <Lightbulb className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-xl mb-6 overflow-hidden">
        <div className="flex border-b border-white/10">
          <button
            onClick={() => setActiveTab('current')}
            className={`px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === 'current'
                ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-400/5'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            可选加固措施
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === 'history'
                ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-400/5'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            加固历史记录
          </button>
          <button
            onClick={() => setActiveTab('convergence')}
            className={`px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === 'convergence'
                ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-400/5'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            收敛趋势分析
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'current' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-cyan-400" />
                  可用加固措施
                </h3>
                <button className="text-cyan-400 text-sm flex items-center gap-1 hover:text-cyan-300">
                  <RefreshCw className="w-4 h-4" />
                  刷新推荐
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableMeasures.map(measure => (
                  <div
                    key={measure.id}
                    onClick={() => toggleMeasure(measure.id)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedMeasures.includes(measure.id)
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            measure.type === HardeningMeasureType.GUARD_RING ? 'bg-blue-500/20 text-blue-400' :
                            measure.type === HardeningMeasureType.ISOLATION_TRENCH ? 'bg-purple-500/20 text-purple-400' :
                            measure.type === HardeningMeasureType.DOPING_ADJUSTMENT ? 'bg-green-500/20 text-green-400' :
                            'bg-orange-500/20 text-orange-400'
                          }`}>
                            {HardeningMeasureTypeLabels[measure.type]}
                          </span>
                          {selectedMeasures.includes(measure.id) && (
                            <span className="px-2 py-0.5 rounded text-xs bg-cyan-500/20 text-cyan-400">
                              已选择
                            </span>
                          )}
                        </div>
                        <h4 className="text-white font-medium">{measure.name}</h4>
                        <p className="text-gray-400 text-sm mt-1">{measure.description}</p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">预计改善</p>
                        <p className="text-green-400 font-medium">+{measure.estimatedImprovement}%</p>
                      </div>
                      <div>
                        <p className="text-gray-500">复杂度</p>
                        <p className={`font-medium ${
                          measure.complexity === 'high' ? 'text-red-400' :
                          measure.complexity === 'medium' ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          {measure.complexity === 'high' ? '高' : measure.complexity === 'medium' ? '中' : '低'}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">成本</p>
                        <p className={`font-medium ${
                          measure.cost === 'high' ? 'text-red-400' :
                          measure.cost === 'medium' ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          {measure.cost === 'high' ? '高' : measure.cost === 'medium' ? '中' : '低'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-cyan-400" />
                加固历史记录
              </h3>

              <div className="space-y-4">
                {hardeningHistory.map((record, index) => (
                  <div key={index} className="p-4 rounded-lg border border-white/10 bg-white/5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center">
                          <span className="text-cyan-400 font-bold">{record.iteration}</span>
                        </div>
                        <div>
                          <h4 className="text-white font-medium">第 {record.iteration} 轮加固</h4>
                          <p className="text-gray-500 text-sm">{record.date} · 审核：{record.reviewedBy}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm font-medium">
                        改善 {record.improvement}%
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-3 text-sm">
                      <div>
                        <p className="text-gray-500">加固前错误率</p>
                        <p className="text-white font-medium">{record.errorRateBefore.toExponential(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">加固后错误率</p>
                        <p className="text-white font-medium">{record.errorRateAfter.toExponential(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">改善幅度</p>
                        <p className="text-green-400 font-medium">{record.improvement}%</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-gray-500 text-sm mb-1">应用措施：</p>
                      <div className="flex flex-wrap gap-2">
                        {record.measures.map((m, i) => (
                          <span key={i} className="px-2 py-1 bg-white/10 rounded text-gray-300 text-xs">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'convergence' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-cyan-400" />
                错误率收敛趋势
              </h3>

              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={convergenceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="iteration" stroke="#64748b" fontSize={12} label={{ value: '迭代次数', position: 'bottom', fill: '#64748b' }} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                      formatter={(value: number) => [value.toExponential(3), '错误率']}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="errorRate"
                      stroke="#06b6d4"
                      strokeWidth={2}
                      dot={{ fill: '#06b6d4', strokeWidth: 2 }}
                      name="实际错误率"
                    />
                    <Line
                      type="monotone"
                      dataKey="target"
                      stroke="#22c55e"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="目标错误率"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-gray-400 text-sm">收敛迭代次数</p>
                  <p className="text-2xl font-bold text-white mt-1">5 次</p>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-gray-400 text-sm">平均每次改善</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">31%</p>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-gray-400 text-sm">是否达到目标</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">是</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
