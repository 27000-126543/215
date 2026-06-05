
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, ArrowLeft, Save, Play, Info } from 'lucide-react';
import { api } from '../../services/api';
import { ParticleType, ParticleTypeLabels } from '../../../shared';

const DEVICE_TYPES = [
  'CMOS-Inverter',
  'SRAM-6T',
  'Flip-Flop-D',
  'Op-Amp',
  'ADC-12bit',
  'DAC-12bit',
  'PLL-Analog',
  'Transceiver'
];

export default function CreateTask() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetErrorRate: 0.001,
    deviceType: 'CMOS-Inverter',
    particleType: ParticleType.PROTON,
    energyMin: 1,
    energyMax: 100,
    flux: 1e6,
    fluence: 1e10,
    exposureTime: 3600
  });
  const [layoutFile, setLayoutFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (startSimulation = false) => {
    if (!formData.name.trim()) {
      setError('请输入任务名称');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.tasks.create({
        name: formData.name,
        description: formData.description,
        targetErrorRate: formData.targetErrorRate,
        deviceType: formData.deviceType,
        radiationParams: {
          particleType: formData.particleType,
          energySpectrum: [{
            min: formData.energyMin,
            max: formData.energyMax,
            unit: 'MeV'
          }],
          flux: formData.flux,
          fluence: formData.fluence,
          exposureTime: formData.exposureTime
        }
      });

      if (response.success && response.data) {
        const taskId = response.data.id;
        
        if (layoutFile) {
          await api.tasks.uploadLayout(taskId, layoutFile);
        }

        if (startSimulation) {
          await api.tasks.startSimulation(taskId);
        }

        navigate(`/tasks/${taskId}`);
      } else {
        setError(response.message || '创建任务失败');
      }
    } catch (err) {
      setError('创建任务时发生错误');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLayoutFile(e.target.files[0]);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/tasks')}
          className="p-2 rounded-lg glass-panel hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">创建新模拟任务</h1>
          <p className="text-gray-400 text-sm mt-1">配置器件参数和辐射环境，开始单粒子效应模拟</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-xl p-6 glow-border">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-cyan-400" />
            基本信息
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                任务名称 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
                placeholder="例如：SRAM_65nm_抗辐射评估"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                任务描述
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all resize-none"
                placeholder="描述器件类型、工艺节点、测试目标等信息..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                器件类型
              </label>
              <select
                value={formData.deviceType}
                onChange={(e) => setFormData({ ...formData, deviceType: e.target.value })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              >
                {DEVICE_TYPES.map(type => (
                  <option key={type} value={type} className="bg-gray-900">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                目标错误率
              </label>
              <input
                type="number"
                step="0.0001"
                value={formData.targetErrorRate}
                onChange={(e) => setFormData({ ...formData, targetErrorRate: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              />
              <p className="text-xs text-gray-500 mt-1">单位：错误数/粒子·cm²</p>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-6 glow-border">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-cyan-400" />
            器件版图文件
          </h2>
          
          <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors">
            <input
              type="file"
              id="layout-upload"
              onChange={handleFileChange}
              className="hidden"
              accept=".gds,.oas,.lef,.def,.json"
            />
            <label htmlFor="layout-upload" className="cursor-pointer">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-white font-medium">点击上传器件版图文件</p>
              <p className="text-gray-500 text-sm mt-2">支持 GDSII, OASIS, LEF/DEF, JSON 格式</p>
            </label>
          </div>

          {layoutFile && (
            <div className="mt-4 p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              <p className="text-cyan-300 text-sm">
                已选择：{layoutFile.name} ({(layoutFile.size / 1024).toFixed(2)} KB)
              </p>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-xl p-6 glow-border lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-4">辐射环境参数</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                粒子类型
              </label>
              <select
                value={formData.particleType}
                onChange={(e) => setFormData({ ...formData, particleType: e.target.value as ParticleType })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              >
                {Object.entries(ParticleTypeLabels).map(([value, label]) => (
                  <option key={value} value={value} className="bg-gray-900">
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                最小能量 (MeV)
              </label>
              <input
                type="number"
                value={formData.energyMin}
                onChange={(e) => setFormData({ ...formData, energyMin: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                最大能量 (MeV)
              </label>
              <input
                type="number"
                value={formData.energyMax}
                onChange={(e) => setFormData({ ...formData, energyMax: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                粒子通量 (cm⁻²·s⁻¹)
              </label>
              <input
                type="number"
                value={formData.flux}
                onChange={(e) => setFormData({ ...formData, flux: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                总注量 (cm⁻²)
              </label>
              <input
                type="number"
                value={formData.fluence}
                onChange={(e) => setFormData({ ...formData, fluence: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                辐照时间 (秒)
              </label>
              <input
                type="number"
                value={formData.exposureTime}
                onChange={(e) => setFormData({ ...formData, exposureTime: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end gap-4">
        <button
          onClick={() => navigate('/tasks')}
          className="px-6 py-3 rounded-lg border border-white/20 text-gray-300 hover:bg-white/5 transition-colors"
        >
          取消
        </button>
        <button
          onClick={() => handleSubmit(false)}
          disabled={loading}
          className="px-6 py-3 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          保存草稿
        </button>
        <button
          onClick={() => handleSubmit(true)}
          disabled={loading}
          className="px-6 py-3 rounded-lg btn-primary text-white flex items-center gap-2 disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          创建并开始模拟
        </button>
      </div>
    </div>
  );
}
