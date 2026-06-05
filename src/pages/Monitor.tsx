
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ArrowLeft, AlertTriangle, CheckCircle, Bell, Activity, Cpu, Zap, RefreshCw, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AlertLevel, AlertLevelLabels, TaskStatusLabels } from '../../shared';

interface NodeData {
  id: string;
  name: string;
  currentCharge: number;
  threshold: number;
  alertLevel: 'normal' | 'warning' | 'danger';
  history: { time: string; charge: number }[];
}

interface AlertItem {
  id: string;
  nodeName: string;
  level: AlertLevel;
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  charge: number;
  threshold: number;
}

export default function Monitor() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [selectedTask, setSelectedTask] = useState<string>(taskId || '');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  const tasks = [
    { id: '1', name: 'SRAM_65nm_抗辐射评估', status: 'transport_simulation' },
    { id: '2', name: 'MCU_28nm_重离子测试', status: 'deposition_analysis' },
    { id: '3', name: 'FPGA_16nm_质子辐照', status: 'completed' },
  ];

  const [nodes, setNodes] = useState<NodeData[]>([
    {
      id: '1',
      name: 'SRAM_Cell_001',
      currentCharge: 0.85,
      threshold: 1.0,
      alertLevel: 'warning',
      history: []
    },
    {
      id: '2',
      name: 'SRAM_Cell_002',
      currentCharge: 1.25,
      threshold: 1.0,
      alertLevel: 'danger',
      history: []
    },
    {
      id: '3',
      name: 'SenseAmp_001',
      currentCharge: 0.45,
      threshold: 0.8,
      alertLevel: 'normal',
      history: []
    },
    {
      id: '4',
      name: 'Decoder_001',
      currentCharge: 0.62,
      threshold: 1.2,
      alertLevel: 'normal',
      history: []
    },
    {
      id: '5',
      name: 'SRAM_Cell_003',
      currentCharge: 1.1,
      threshold: 1.0,
      alertLevel: 'danger',
      history: []
    },
  ]);

  useEffect(() => {
    const initialHistory = Array.from({ length: 30 }, (_, i) => ({
      time: `${i * 2}s`,
      charge: 0.3 + Math.random() * 0.4
    }));

    setNodes(prev => prev.map(node => ({
      ...node,
      history: initialHistory.map(h => ({
        ...h,
        charge: node.alertLevel === 'danger' ? 0.8 + Math.random() * 0.5 : 
                node.alertLevel === 'warning' ? 0.6 + Math.random() * 0.4 :
                0.2 + Math.random() * 0.5
      }))
    })));

    setAlerts([
      {
        id: 'a1',
        nodeName: 'SRAM_Cell_002',
        level: AlertLevel.CRITICAL,
        message: '电荷收集量超过阈值25%，可能触发单粒子翻转',
        timestamp: new Date(Date.now() - 30000),
        acknowledged: false,
        charge: 1.25,
        threshold: 1.0
      },
      {
        id: 'a2',
        nodeName: 'SRAM_Cell_003',
        level: AlertLevel.DANGER,
        message: '电荷收集量超过阈值10%',
        timestamp: new Date(Date.now() - 60000),
        acknowledged: true,
        charge: 1.1,
        threshold: 1.0
      },
      {
        id: 'a3',
        nodeName: 'SRAM_Cell_001',
        level: AlertLevel.WARNING,
        message: '电荷收集量接近阈值，持续监控中',
        timestamp: new Date(Date.now() - 120000),
        acknowledged: true,
        charge: 0.85,
        threshold: 1.0
      },
    ]);
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setNodes(prev => prev.map(node => {
        const newCharge = node.currentCharge + (Math.random() - 0.5) * 0.1;
        const clampedCharge = Math.max(0, Math.min(2, newCharge));
        const newLevel = clampedCharge >= node.threshold * 1.1 ? 'danger' :
                        clampedCharge >= node.threshold * 0.85 ? 'warning' : 'normal';
        
        return {
          ...node,
          currentCharge: clampedCharge,
          alertLevel: newLevel,
          history: [...node.history.slice(1), {
            time: `${(node.history.length + 1) * 2}s`,
            charge: clampedCharge
          }]
        };
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleAcknowledge = (alertId: string) => {
    setAlerts(prev => prev.map(a => 
      a.id === alertId ? { ...a, acknowledged: true } : a
    ));
  };

  const getAlertColor = (level: AlertLevel) => {
    switch (level) {
      case AlertLevel.CRITICAL: return 'bg-red-500';
      case AlertLevel.DANGER: return 'bg-orange-500';
      case AlertLevel.WARNING: return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getNodeStatusColor = (level: string) => {
    switch (level) {
      case 'danger': return 'text-red-400 bg-red-500/20 border-red-500/50';
      case 'warning': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/50';
      default: return 'text-green-400 bg-green-500/20 border-green-500/50';
    }
  };

  const selectedNodeData = nodes.find(n => n.id === selectedNode);
  const activeTask = tasks.find(t => t.id === selectedTask);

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
            <h1 className="text-2xl font-bold text-white">实时监控中心</h1>
            <p className="text-gray-400 text-sm mt-1">敏感节点电荷收集量实时监控与多级预警</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <select
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500/50"
          >
            <option value="" className="bg-gray-900">选择模拟任务</option>
            {tasks.map(task => (
              <option key={task.id} value={task.id} className="bg-gray-900">
                {task.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              autoRefresh 
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50' 
                : 'bg-white/5 text-gray-400 border border-white/10'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? '自动刷新中' : '已暂停'}
          </button>
        </div>
      </div>

      {activeTask && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="glass-panel rounded-xl p-4 glow-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">任务状态</p>
                <p className="text-xl font-bold text-white mt-1">
                  {TaskStatusLabels[activeTask.status as keyof typeof TaskStatusLabels]}
                </p>
              </div>
              <div className="p-3 bg-cyan-500/20 rounded-lg">
                <Activity className="w-6 h-6 text-cyan-400" />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-4 glow-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">敏感节点</p>
                <p className="text-xl font-bold text-white mt-1">{nodes.length}</p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Cpu className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-4 glow-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">告警节点</p>
                <p className="text-xl font-bold text-red-400 mt-1">
                  {nodes.filter(n => n.alertLevel !== 'normal').length}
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
                <p className="text-gray-400 text-sm">未确认告警</p>
                <p className="text-xl font-bold text-yellow-400 mt-1">
                  {alerts.filter(a => !a.acknowledged).length}
                </p>
              </div>
              <div className="p-3 bg-yellow-500/20 rounded-lg">
                <Bell className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-xl p-6 glow-border">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              敏感节点状态
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {nodes.map(node => (
                <div
                  key={node.id}
                  onClick={() => setSelectedNode(node.id)}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedNode === node.id
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-medium text-sm">{node.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs border ${getNodeStatusColor(node.alertLevel)}`}>
                      {node.alertLevel === 'danger' ? '告警' : node.alertLevel === 'warning' ? '警告' : '正常'}
                    </span>
                  </div>
                  
                  <div className="flex items-end gap-2 mb-2">
                    <span className="text-2xl font-bold text-white">
                      {node.currentCharge.toFixed(2)}
                    </span>
                    <span className="text-gray-500 text-sm mb-1">pC</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>阈值: {node.threshold} pC</span>
                      <span>{((node.currentCharge / node.threshold) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          node.alertLevel === 'danger' ? 'bg-red-500' :
                          node.alertLevel === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min((node.currentCharge / node.threshold) * 100, 150)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedNodeData && (
            <div className="glass-panel rounded-xl p-6 glow-border">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                {selectedNodeData.name} - 电荷收集量趋势
              </h2>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={selectedNodeData.history}>
                    <defs>
                      <linearGradient id="colorCharge" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="charge"
                      stroke="#06b6d4"
                      fill="url(#colorCharge)"
                      name="电荷 (pC)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-gray-400 text-sm">阈值: {selectedNodeData.threshold} pC</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <span className="text-gray-400 text-sm">警告线: {(selectedNodeData.threshold * 0.85).toFixed(2)} pC</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-xl p-6 glow-border">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-yellow-400" />
              告警记录
            </h2>

            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {alerts.map(alert => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border transition-all ${
                    alert.acknowledged
                      ? 'border-white/10 bg-white/5 opacity-60'
                      : 'border-white/20 bg-white/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${getAlertColor(alert.level)}/20`}>
                      <AlertTriangle className={`w-4 h-4 ${
                        alert.level === AlertLevel.CRITICAL ? 'text-red-400' :
                        alert.level === AlertLevel.DANGER ? 'text-orange-400' : 'text-yellow-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getAlertColor(alert.level)} text-white`}>
                          {AlertLevelLabels[alert.level]}
                        </span>
                        <span className="text-gray-500 text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(alert.timestamp).toLocaleTimeString('zh-CN')}
                        </span>
                      </div>
                      <h4 className="text-white text-sm font-medium">{alert.nodeName}</h4>
                      <p className="text-gray-400 text-xs mt-1">{alert.message}</p>
                      <p className="text-gray-500 text-xs mt-2">
                        电荷: {alert.charge.toFixed(2)} pC / 阈值: {alert.threshold} pC
                      </p>
                      
                      {!alert.acknowledged && (
                        <button
                          onClick={() => handleAcknowledge(alert.id)}
                          className="mt-3 px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs rounded hover:bg-cyan-500/30 transition-colors"
                        >
                          确认告警
                        </button>
                      )}
                      {alert.acknowledged && (
                        <div className="mt-2 flex items-center gap-1 text-green-400 text-xs">
                          <CheckCircle className="w-3 h-3" />
                          已确认
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-6 glow-border">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-400" />
              模拟进度
            </h2>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">粒子输运</span>
                  <span className="text-white">75%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">能量沉积计算</span>
                  <span className="text-white">62%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: '62%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">错误率评估</span>
                  <span className="text-white">30%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: '30%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
