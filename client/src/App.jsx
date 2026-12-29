import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './features/auth/AuthPage.jsx';
import Dashboard from './features/tasks/Dashboard.jsx';
import TaskDetails from './features/tasks/TaskDetails.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { SessionSkeleton } from './components/ui/Skeleton.jsx';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <SessionSkeleton />;

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
      />
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="login" />
          )
        }
      />
      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="register" />
          )
        }
      />
      <Route
        path="/dashboard"
        element={user ? <Dashboard /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/tasks/:id"
        element={user ? <TaskDetails /> : <Navigate to="/login" replace />}
      />
      <Route
        path="*"
        element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  );
}
