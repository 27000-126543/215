
import { Bell, Search, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

const Header = ({ onToggleSidebar, sidebarOpen = true }: HeaderProps) => {
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, message: '任务 #1234 模拟完成，等待审批', time: '5分钟前', type: 'info' },
    { id: 2, message: '敏感节点 N2 电荷收集超过阈值', time: '12分钟前', type: 'warning' },
    { id: 3, message: '新的加固方案已推荐', time: '1小时前', type: 'success' }
  ];

  return (
    <header className="h-14 bg-space-900/80 backdrop-blur-md border-b border-panel-border flex items-center justify-between px-4 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-md text-gray-400 hover:text-white hover:bg-panel-hover transition-colors"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="搜索任务、器件..."
            className="bg-panel-bg border border-panel-border rounded-md pl-10 pr-4 py-1.5 text-sm text-gray-300 w-64 focus:outline-none focus:border-tech-cyan/50 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-md text-gray-400 hover:text-white hover:bg-panel-hover transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-tech-red rounded-full animate-pulse" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 glass-panel rounded-lg shadow-xl overflow-hidden z-50">
              <div className="p-3 border-b border-panel-border">
                <h3 className="text-white font-medium text-sm">通知中心</h3>
              </div>
              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="p-3 border-b border-panel-border/50 hover:bg-panel-hover/50 cursor-pointer transition-colors"
                  >
                    <p className="text-gray-300 text-sm">{notification.message}</p>
                    <p className="text-gray-500 text-xs mt-1">{notification.time}</p>
                  </div>
                ))}
              </div>
              <div className="p-2 border-t border-panel-border">
                <button className="w-full text-center text-tech-cyan text-sm hover:underline">
                  查看全部通知
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-panel-bg border border-panel-border">
          <span className="w-2 h-2 bg-tech-green rounded-full animate-pulse" />
          <span className="text-gray-400 text-sm">系统正常运行</span>
        </div>
      </div>
    </header>
  );
};

export default Header;

