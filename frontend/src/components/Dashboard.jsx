import { Navigate } from 'react-router-dom';

// Dashboard is replaced by the multi-page layout.
// This redirect handles any lingering /dashboard links.
function Dashboard() {
  return <Navigate to="/" replace />;
}

export default Dashboard;
