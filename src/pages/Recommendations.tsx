
import { useState } from 'react';
import { Lightbulb, Star, TrendingDown, Filter, Download, Eye, Zap, Shield } from 'lucide-react';
import { ParticleType, ParticleTypeLabels, HardeningMeasureTypeLabels } from '../../shared';

interface Recommendation {
  id: string;
  deviceType: string;
  radiationSource: ParticleType;
  hardeningMeasures: string[];
  estimatedErrorRate: number;
  confidence: number;
  usageCount: number;
  similarCases: number;
  avgImprovement: number;
}

export default function Recommendations() {
  const [filterDevice, setFilterDevice] = useState('');
  const [filterRadiation, setFilterRadiation] = useState('');
  const [sortBy, setSortBy] = useState('confidence');

  const recommendations: Recommendation[] = [
    {
      id: 'r1',
      deviceType: 'SRAM_65nm',
      radiationSource: ParticleType.HEAVY_ION,
      hardeningMeasures: ['添加抗辐射保护环', '掺杂浓度调整', '增加版图间距'],
      estimatedErrorRate: 0.00085,
      confidence: 0.92,
      usageCount: 15,
      similarCases: 23,
      avgImprovement: 45
    },
    {
      id: 'r2',
      deviceType: 'MCU_28nm',
      radiationSource: ParticleType.PROTON,
      hardeningMeasures: ['增加隔离沟槽', '三重模块冗余'],
      estimatedErrorRate: 0.00055,
      confidence: 0.88,
      usageCount: 8,
      similarCases: 12,
      avgImprovement: 52
    },
    {
      id: 'r3',
      deviceType: 'FPGA_16nm',
      radiationSource: ParticleType.NEUTRON,
      hardeningMeasures: ['添加抗辐射保护环', '增加版图间距', '工艺优化'],
      estimatedErrorRate: 0.0012,
      confidence: 0.85,
      usageCount: 6,
      similarCases: 8,
      avgImprovement: 38
    },
    {
      id: 'r4',
      deviceType: 'SRAM_45nm',
      radiationSource: ParticleType.ALPHA,
      hardeningMeasures: ['掺杂浓度调整', 'BIST加固'],
      estimatedErrorRate: 0.00092,
      confidence: 0.79,
      usageCount: 4,
      similarCases: 6,
      avgImprovement: 33
    },
  ];

  const filteredRecommendations = recommendations.filter(r => {
    if (filterDevice && !r.deviceType.toLowerCase().includes(filterDevice.toLowerCase())) return false;
    if (filterRadiation && r.radiationSource !== filterRadiation) return false;
    return true;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'confidence': return b.confidence - a.confidence;
      case 'usage': return b.usageCount - a.usageCount;
      case 'improvement': return b.avgImprovement - a.avgImprovement;
      default: return 0;
    }
  });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Lightbulb className="w-7 h-7 text-yellow-400" />
            智能推荐引擎
          </h1>
          <p className="text-gray-400 text-sm mt-1">基于历史模拟数据，智能推荐最优加固方案组合</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">推荐方案总数</p>
              <p className="text-2xl font-bold text-white mt-1">{recommendations.length}</p>
            </div>
            <div className="p-3 bg-cyan-500/20 rounded-lg">
              <Lightbulb className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">平均置信度</p>
              <p className="text-2xl font-bold text-white mt-1">
                {Math.round(recommendations.reduce((s, r) => s + r.confidence, 0) / recommendations.length * 100)}%
              </p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <Star className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">累计应用次数</p>
              <p className="text-2xl font-bold text-white mt-1">
                {recommendations.reduce((s, r) => s + r.usageCount, 0)}
              </p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Download className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">平均改善率</p>
              <p className="text-2xl font-bold text-green-400 mt-1">
                {Math.round(recommendations.reduce((s, r) => s + r.avgImprovement, 0) / recommendations.length)}%
              </p>
            </div>
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <TrendingDown className="w-6 h-6 text-yellow-400" />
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
            placeholder="器件类型..."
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
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500/50"
          >
            <option value="confidence" className="bg-gray-900">按置信度排序</option>
            <option value="usage" className="bg-gray-900">按使用次数排序</option>
            <option value="improvement" className="bg-gray-900">按改善率排序</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredRecommendations.map(rec => (
          <div key={rec.id} className="glass-panel rounded-xl p-6 glow-border">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-white">{rec.deviceType}</h3>
                  <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded">
                    {ParticleTypeLabels[rec.radiationSource]}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-400">
                    <Star className="w-4 h-4 inline mr-1 text-yellow-400" />
                    置信度 {Math.round(rec.confidence * 100)}%
                  </span>
                  <span className="text-gray-400">
                    <Download className="w-4 h-4 inline mr-1" />
                    已应用 {rec.usageCount} 次
                  </span>
                  <span className="text-gray-400">
                    <Eye className="w-4 h-4 inline mr-1" />
                    {rec.similarCases} 个相似案例
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-green-400 font-bold text-xl">+{rec.avgImprovement}%</p>
                <p className="text-gray-500 text-xs">平均改善</p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-gray-400 text-sm mb-2">推荐加固措施：</p>
              <div className="flex flex-wrap gap-2">
                {rec.hardeningMeasures.map((measure, i) => (
                  <span key={i} className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs rounded-full flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    {measure}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-gray-500 text-xs">预计错误率</p>
                <p className="text-white font-semibold">{rec.estimatedErrorRate.toExponential(2)}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">训练样本数</p>
                <p className="text-white font-semibold">{rec.similarCases * 10}+</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 btn-primary py-2 rounded-lg text-white text-sm flex items-center justify-center gap-2">
                <Zap className="w-4 h-4" />
                应用此方案
              </button>
              <button className="px-4 py-2 rounded-lg border border-white/20 text-gray-300 text-sm hover:bg-white/5">
                查看详情
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
