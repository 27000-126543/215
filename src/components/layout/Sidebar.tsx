
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ListTodo, 
  Cpu, 
  Activity, 
  Shield, 
  Lightbulb,
  CheckSquare, 
  FileBarChart, 
  BarChart3, 
  Settings,
  LogOut,
  Atom
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { UserRoleLabels } from '../../../shared';

const Sidebar = () => {
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: '仪表盘' },
    { path: '/tasks', icon: ListTodo, label: '任务管理' },
    { path: '/visualization', icon: Cpu, label: '三维可视化' },
    { path: '/monitor', icon: Activity, label: '实时监控' },
    { path: '/hardening', icon: Shield, label: '加固优化' },
    { path: '/recommendations', icon: Lightbulb, label: '智能推荐' },
    { path: '/approvals', icon: CheckSquare, label: '审批中心' },
    { path: '/reports', icon: FileBarChart, label: '报告导出' },
    { path: '/statistics', icon: BarChart3, label: '统计看板' },
    { path: '/settings', icon: Settings, label: '系统设置' }
  ];

  if (!isAuthenticated) return null;

  return (
    <div className="w-64 h-screen bg-space-900/95 backdrop-blur-md border-r border-panel-border flex flex-col fixed left-0 top-0 z-40">
      <div className="p-4 border-b border-panel-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-tech-cyan to-space-600 flex items-center justify-center animate-glow">
            <Atom className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm">辐射效应模拟平台</h1>
            <p className="text-gray-500 text-xs">Radiation Sim Pro</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto scrollbar-thin">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-tech-cyan/20 text-tech-cyan border border-tech-cyan/30'
                    : 'text-gray-400 hover:text-white hover:bg-panel-hover'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="p-3 border-t border-panel-border">
        <div className="mb-3 p-3 glass-panel rounded-md">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-space-500 to-tech-cyan flex items-center justify-center text-white text-sm font-medium">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-gray-500 text-xs truncate">
                {user?.role ? UserRoleLabels[user.role] : ''}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-gray-400 hover:text-white hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">退出登录</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

