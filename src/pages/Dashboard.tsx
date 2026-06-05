
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Cpu, 
  Activity, 
  CheckCircle, 
  AlertTriangle,
  Play,
  Plus,
  ChevronRight,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area
} from 'recharts';
import { api } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalTasks: 0,
    runningTasks: 0,
    completedTasks: 0,
    completionRate: '0',
    activeAlerts: 0
  });
  const [radarData, setRadarData] = useState<any[]>([]);
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [overviewRes, radarRes, dailyRes, tasksRes] = await Promise.all([
      api.statistics.overview(),
      api.statistics.radar(),
      api.statistics.daily(),
      api.tasks.list({ limit: 5 })
    ]);

    if (overviewRes.success) setStats(overviewRes.data);
    if (radarRes.success) setRadarData(radarRes.data);
    if (dailyRes.success) setDailyData(dailyRes.data);
    if (tasksRes.success && tasksRes.data?.tasks) setRecentTasks(tasksRes.data.tasks);
  };

  const statCards = [
    { label: '总任务数', value: stats.totalTasks, icon: Cpu, color: 'from-blue-500 to-cyan-500' },
    { label: '运行中', value: stats.runningTasks, icon: Activity, color: 'from-cyan-500 to-teal-500' },
    { label: '已完成', value: stats.completedTasks, icon: CheckCircle, color: 'from-green-500 to-emerald-500' },
    { label: '活跃告警', value: stats.activeAlerts, icon: AlertTriangle, color: 'from-orange-500 to-red-500' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">仪表盘</h1>
          <p className="text-gray-400 mt-1">宇航电子器件辐射效应模拟概览</p>
        </div>
        <div className="flex gap-3">
          <Link to="/tasks/create" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            新建任务
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <div key={index} className="glass-panel p-5 relative overflow-hidden group hover:border-tech-cyan/30 transition-all duration-300">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${card.color} opacity-10 rounded-bl-full`} />
            <div className="relative">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-gray-400 text-sm">{card.label}</p>
              <p className="text-3xl font-bold text-white mt-1">{card.value}</p>
              {card.label === '完成率' && (
                <p className="text-tech-green text-sm mt-1">{stats.completionRate}%</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">性能雷达图</h2>
            <span className="text-gray-500 text-sm">综合评估指标</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1E293B" />
                <PolarAngleAxis 
                  dataKey="category" 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                />
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[0, 100]} 
                  tick={{ fill: '#6B7280', fontSize: 10 }}
                />
                <Radar
                  name="性能"
                  dataKey="value"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">整改效率</h2>
            <TrendingUp className="w-5 h-5 text-tech-green" />
          </div>
          <div className="space-y-4">
            <div className="p-3 bg-panel-bg rounded-lg border border-panel-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">本周完成率</span>
                <span className="text-tech-green font-medium">{stats.completionRate}%</span>
              </div>
              <div className="h-2 bg-panel-border rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-tech-green to-tech-cyan rounded-full transition-all duration-1000"
                  style={{ width: `${stats.completionRate}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-panel-bg rounded-lg border border-panel-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">平均迭代次数</span>
                <span className="text-tech-cyan font-medium">2.5次</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-tech-cyan" />
                <span className="text-gray-500 text-xs">目标: ≤ 3次</span>
              </div>
            </div>

            <div className="p-3 bg-panel-bg rounded-lg border border-panel-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">预测准确度</span>
                <span className="text-tech-yellow font-medium">88.5%</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-tech-yellow" />
                <span className="text-gray-500 text-xs">较上周 +3.2%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">每日任务趋势</h2>
            <span className="text-gray-500 text-sm">近7天</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  tickFormatter={(value) => value.split('-').slice(1).join('/')}
                />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: '1px solid #1E293B',
                    borderRadius: '8px',
                    color: '#E2E8F0'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="totalTasks"
                  stroke="#06B6D4"
                  fillOpacity={1}
                  fill="url(#colorTasks)"
                  name="总任务"
                />
                <Line type="monotone" dataKey="completedTasks" stroke="#10B981" name="已完成" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">最近任务</h2>
            <Link to="/tasks" className="text-tech-cyan text-sm hover:underline flex items-center gap-1">
              查看全部 <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentTasks.map((task: any) => (
              <Link
                key={task.id}
                to={`/tasks/${task.id}`}
                className="block p-3 bg-panel-bg rounded-lg border border-panel-border hover:border-tech-cyan/30 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{task.name}</p>
                    <p className="text-gray-500 text-xs mt-1">创建者: {task.creatorName}</p>
                  </div>
                  <span className={`ml-2 px-2 py-0.5 rounded text-xs ${
                    task.status === 'completed' ? 'bg-tech-green/20 text-tech-green' :
                    task.status === 'running' ? 'bg-tech-cyan/20 text-tech-cyan' :
                    'bg-gray-500/20 text-gray-400'
                  }`}>
                    {task.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

