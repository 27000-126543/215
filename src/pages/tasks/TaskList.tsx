
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Filter, Search, Eye, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import { TaskStatus, TaskStatusLabels, TaskStatusColors, ParticleTypeLabels } from '../../../shared';

const TaskList = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTasks();
  }, [page, statusFilter]);

  const loadTasks = async () => {
    setLoading(true);
    const res = await api.tasks.list({ status: statusFilter, page, limit: 10 });
    if (res.success && res.data) {
      setTasks(res.data.tasks || []);
      setTotal(res.data.total || 0);
    }
    setLoading(false);
  };

  const handleStartSimulation = async (taskId: string) => {
    await api.tasks.startSimulation(taskId);
    loadTasks();
  };

  const statusOptions = [
    { value: '', label: '全部状态' },
    ...Object.entries(TaskStatusLabels).map(([value, label]) => ({ value, label }))
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">任务管理</h1>
          <p className="text-gray-400 mt-1">管理所有辐射效应模拟任务</p>
        </div>
        <Link to="/tasks/create" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          新建任务
        </Link>
      </div>

      <div className="glass-panel p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="搜索任务名称..."
              className="w-full input-field pl-10"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field min-w-40"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-panel-border">
                <th className="text-left px-4 py-3 text-gray-400 text-sm font-medium">任务名称</th>
                <th className="text-left px-4 py-3 text-gray-400 text-sm font-medium">创建者</th>
                <th className="text-left px-4 py-3 text-gray-400 text-sm font-medium">状态</th>
                <th className="text-left px-4 py-3 text-gray-400 text-sm font-medium">错误率</th>
                <th className="text-left px-4 py-3 text-gray-400 text-sm font-medium">迭代次数</th>
                <th className="text-left px-4 py-3 text-gray-400 text-sm font-medium">创建时间</th>
                <th className="text-left px-4 py-3 text-gray-400 text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    加载中...
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    暂无任务数据
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.id} className="border-b border-panel-border/50 hover:bg-panel-hover/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-white text-sm font-medium">{task.name}</p>
                      <p className="text-gray-500 text-xs truncate max-w-xs">{task.description}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">
                      {task.creatorName || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`status-badge ${TaskStatusColors[task.status as keyof typeof TaskStatusColors] || 'bg-gray-500'} text-white`}>
                        {TaskStatusLabels[task.status as keyof typeof TaskStatusLabels] || task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">
                      {task.errorRate ? `${(task.errorRate * 100).toFixed(4)}%` : '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">
                      {task.iterations || 0}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-sm">
                      {new Date(task.createdAt).toLocaleDateString('zh-CN')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/tasks/${task.id}`}
                          className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-panel-hover transition-colors"
                          title="查看详情"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {task.status !== 'completed' && (
                          <button
                            onClick={() => handleStartSimulation(task.id)}
                            className="p-1.5 rounded-md text-tech-cyan hover:text-white hover:bg-tech-cyan/20 transition-colors"
                            title="开始模拟"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-panel-border">
          <p className="text-gray-500 text-sm">
            共 {total} 条记录
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-md border border-panel-border text-gray-400 hover:text-white hover:border-tech-cyan/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-gray-400 text-sm px-2">第 {page} 页</span>
            <button
              onClick={() => setPage(page + 1)}
              className="p-1.5 rounded-md border border-panel-border text-gray-400 hover:text-white hover:border-tech-cyan/50 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskList;

