
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TaskList from './pages/tasks/TaskList';
import CreateTask from './pages/tasks/CreateTask';
import TaskDetail from './pages/tasks/TaskDetail';
import Visualization from './pages/Visualization';
import Monitor from './pages/Monitor';
import Hardening from './pages/Hardening';
import Recommendations from './pages/Recommendations';
import Approvals from './pages/Approvals';
import Reports from './pages/Reports';
import Statistics from './pages/Statistics';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="tasks" element={<TaskList />} />
          <Route path="tasks/create" element={<CreateTask />} />
          <Route path="tasks/:id" element={<TaskDetail />} />
          <Route path="visualization" element={<Visualization />} />
          <Route path="visualization/:taskId" element={<Visualization />} />
          <Route path="monitor" element={<Monitor />} />
          <Route path="monitor/:taskId" element={<Monitor />} />
          <Route path="hardening" element={<Hardening />} />
          <Route path="hardening/:taskId" element={<Hardening />} />
          <Route path="recommendations" element={<Recommendations />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="reports" element={<Reports />} />
          <Route path="statistics" element={<Statistics />} />
          <Route path="settings" element={<div className="p-6"><h1 className="text-white text-2xl">系统设置</h1><p className="text-gray-400 mt-2">系统设置功能开发中...</p></div>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

