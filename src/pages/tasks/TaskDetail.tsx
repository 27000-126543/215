
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, RefreshCw, FileText, Eye, AlertTriangle, CheckCircle, Clock, Activity, Cpu, Zap } from 'lucide-react';
import { api } from '../../services/api';
import { TaskStatusLabels, TaskStatusColors, TaskStatus, ParticleTypeLabels } from '../../../shared';

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    if (id) {
      loadTask();
    }
  }, [id]);

  const loadTask = async () => {
    if (!id) return;
    try {
      const response = await api.tasks.get(id);
      if (response.success) {
        setTask(response.data);
      }
    } catch (error) {
      console.error('加载任务失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSimulation = async () => {
    if (!id) return;
    setSimulating(true);
    try {
      await api.tasks.startSimulation(id);
      await loadTask();
    } catch (error) {
      console.error('启动模拟失败:', error);
    } finally {
      setSimulating(false);
    }
  };

  const tabs = [
    { id: 'overview', label: '概览', icon: Activity },
    { id: 'visualization', label: '三维可视化', icon: Eye },
    { id: 'monitor', label: '实时监控', icon: Cpu },
    { id: 'hardening', label: '加固优化', icon: Zap },
    { id: 'reports', label: '报告导出', icon: FileText }
  ];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
          <p className="text-gray-400 mt-4">加载任务数据中...</p>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="p-6">
        <div className="glass-panel rounded-xl p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl text-white mb-2">任务不存在</h2>
          <button onClick={() => navigate('/tasks')} className="btn-primary px-6 py-2 rounded-lg text-white mt-4">
            返回任务列表
          </button>
        </div>
      </div>
    );
  }

  const statusColor = TaskStatusColors[task.status as TaskStatus] || 'bg-gray-500';
  const statusLabel = TaskStatusLabels[task.status as TaskStatus] || '未知';

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/tasks')}
            className="p-2 rounded-lg glass-panel hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">{task.name}</h1>
            <p className="text-gray-400 text-sm mt-1">创建者：{task.creatorName || '未知'} · 创建于 {new Date(task.createdAt).toLocaleString('zh-CN')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className={`px-4 py-2 rounded-full ${statusColor} text-white text-sm font-medium`}>
            {statusLabel}
          </div>
          {(task.status === TaskStatus.PENDING_SUBMISSION || task.status === TaskStatus.MODEL_VALIDATION) && (
            <button
              onClick={handleStartSimulation}
              disabled={simulating}
              className="px-6 py-2 rounded-lg btn-primary text-white flex items-center gap-2 disabled:opacity-50"
            >
              {simulating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              开始模拟
            </button>
          )}
          {task.status === TaskStatus.TRANSPORT_SIMULATION && (
            <button className="px-6 py-2 rounded-lg bg-yellow-500/20 text-yellow-400 flex items-center gap-2 border border-yellow-500/30">
              <Pause className="w-4 h-4" />
              模拟进行中...
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">当前错误率</p>
              <p className="text-2xl font-bold text-white mt-1">
                {task.currentErrorRate ? task.currentErrorRate.toExponential(2) : '--'}
              </p>
            </div>
            <div className="p-3 bg-red-500/20 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">目标错误率</p>
              <p className="text-2xl font-bold text-white mt-1">{task.targetErrorRate.toExponential(2)}</p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">迭代次数</p>
              <p className="text-2xl font-bold text-white mt-1">{task.currentIteration || 0} / {task.iterations || 5}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <RefreshCw className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-4 glow-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">粒子类型</p>
              <p className="text-xl font-bold text-white mt-1">
                {task.radiationParams ? ParticleTypeLabels[task.radiationParams.particleType] : '--'}
              </p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-xl mb-6 overflow-hidden">
        <div className="flex border-b border-white/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 flex items-center gap-2 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-400/5'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="glass-panel rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-cyan-400" />
                    版图文件信息
                  </h3>
                  {task.layoutFilePath ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                        <FileText className="w-8 h-8 text-cyan-400" />
                        <div className="flex-1">
                          <p className="text-white text-sm font-medium">
                            {task.layoutFilePath.split('/').pop()}
                          </p>
                          <p className="text-gray-400 text-xs">
                            路径: {task.layoutFilePath}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-400">模型校验状态:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          task.status === TaskStatus.MODEL_VALIDATION || 
                          task.status === TaskStatus.TRANSPORT_SIMULATION ||
                          task.status === TaskStatus.DEPOSITION_ANALYSIS ||
                          task.status === TaskStatus.ERROR_RATE_EVALUATION ||
                          task.status === TaskStatus.HARDENING_ITERATION ||
                          task.status === TaskStatus.COMPLETED
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {task.status === TaskStatus.PENDING_SUBMISSION 
                            ? '等待上传' 
                            : task.status === TaskStatus.MODEL_VALIDATION 
                              ? '校验中' 
                              : '校验通过'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <FileText className="w-10 h-10 text-gray-600 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">暂未上传版图文件</p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">任务描述</h3>
                  <p className="text-gray-300">{task.description || '暂无描述'}</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">辐射环境参数</h3>
                  {task.radiationParams && (
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b border-white/10">
                        <span className="text-gray-400">粒子类型</span>
                        <span className="text-white">{ParticleTypeLabels[task.radiationParams.particleType]}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/10">
                        <span className="text-gray-400">能量范围</span>
                        <span className="text-white">{task.radiationParams.energySpectrum?.[0]?.min || 0} - {task.radiationParams.energySpectrum?.[0]?.max || 0} MeV</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/10">
                        <span className="text-gray-400">粒子通量</span>
                        <span className="text-white">{task.radiationParams.flux?.toExponential(2)} cm⁻²·s⁻¹</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-white/10">
                        <span className="text-gray-400">总注量</span>
                        <span className="text-white">{task.radiationParams.fluence?.toExponential(2)} cm⁻²</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white mb-4">状态流转</h3>
                <div className="relative">
                  {Object.entries(TaskStatusLabels).slice(0, 7).map(([status, label], index) => {
                    const statuses = Object.keys(TaskStatusLabels);
                    const currentIndex = statuses.indexOf(task.status);
                    const thisIndex = statuses.indexOf(status);
                    const isCompleted = thisIndex < currentIndex;
                    const isCurrent = thisIndex === currentIndex;

                    return (
                      <div key={status} className="flex items-center gap-4 mb-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                          isCompleted ? 'bg-green-500' : isCurrent ? 'bg-cyan-500 animate-pulse' : 'bg-gray-700'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="w-4 h-4 text-white" />
                          ) : isCurrent ? (
                            <Clock className="w-4 h-4 text-white" />
                          ) : (
                            <span className="text-gray-400 text-sm">{index + 1}</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${isCurrent ? 'text-cyan-400' : isCompleted ? 'text-green-400' : 'text-gray-500'}`}>
                            {label}
                          </p>
                        </div>
                        {index < 6 && (
                          <div className={`absolute left-4 top-8 w-0.5 h-6 ${
                            isCompleted ? 'bg-green-500' : 'bg-gray-700'
                          }`} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'visualization' && (
            <div className="text-center py-12">
              <Eye className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">三维可视化</h3>
              <p className="text-gray-400 mb-6">点击下方按钮进入三维可视化页面查看粒子径迹和能量沉积分布</p>
              <button
                onClick={() => navigate(`/visualization/${id}`)}
                className="btn-primary px-6 py-3 rounded-lg text-white inline-flex items-center gap-2"
              >
                <Eye className="w-5 h-5" />
                进入三维可视化
              </button>
            </div>
          )}

          {activeTab === 'monitor' && (
            <div className="text-center py-12">
              <Cpu className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">实时监控</h3>
              <p className="text-gray-400 mb-6">查看敏感节点电荷收集量和预警信息</p>
              <button
                onClick={() => navigate(`/monitor/${id}`)}
                className="btn-primary px-6 py-3 rounded-lg text-white inline-flex items-center gap-2"
              >
                <Activity className="w-5 h-5" />
                查看实时监控
              </button>
            </div>
          )}

          {activeTab === 'hardening' && (
            <div className="text-center py-12">
              <Zap className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">加固优化</h3>
              <p className="text-gray-400 mb-6">查看加固历史记录和智能推荐方案</p>
              <button
                onClick={() => navigate(`/hardening/${id}`)}
                className="btn-primary px-6 py-3 rounded-lg text-white inline-flex items-center gap-2"
              >
                <Zap className="w-5 h-5" />
                管理加固方案
              </button>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">报告导出</h3>
              <p className="text-gray-400 mb-6">生成综合报告PDF和导出原始数据</p>
              <div className="flex justify-center gap-4">
                <a
                  href={api.reports.generate(id!)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary px-6 py-3 rounded-lg text-white inline-flex items-center gap-2"
                >
                  <FileText className="w-5 h-5" />
                  生成PDF报告
                </a>
                <a
                  href={api.reports.export(id!, 'csv')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/5 inline-flex items-center gap-2"
                >
                  <FileText className="w-5 h-5" />
                  导出CSV数据
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
