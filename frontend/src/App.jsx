import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login          from './components/Login';
import Register       from './components/Register';
import ProtectedRoute from './components/ProtectedRoute';
import Layout         from './components/Layout';
import TodayPage      from './pages/TodayPage';
import InsightsPage   from './pages/InsightsPage';
import TasksPage      from './pages/TasksPage';
import HabitsPage     from './pages/HabitsPage';
import OnboardingPage from './pages/OnboardingPage';
import './App.css';

function App() {
  const [token,             setToken]             = useState(localStorage.getItem('token'));
  const [onboardingDone,    setOnboardingDone]    = useState(
    localStorage.getItem('onboarding_done') === 'true'
  );

  const handleLogin = (newToken, skipOnboarding = false) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    if (skipOnboarding) {
      localStorage.setItem('onboarding_done', 'true');
      setOnboardingDone(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('onboarding_done');
    setToken(null);
    setOnboardingDone(false);
  };

  const handleOnboardingComplete = () => {
    localStorage.setItem('onboarding_done', 'true');
    setOnboardingDone(true);
  };

  const protect = (Page) => (
    <ProtectedRoute onLogout={handleLogout}>
      <Layout onLogout={handleLogout}>
        <Page />
      </Layout>
    </ProtectedRoute>
  );

  // After login, if onboarding not done, redirect to /onboarding
  const homeElement = token
    ? (onboardingDone
        ? protect(TodayPage)
        : <Navigate to="/onboarding" replace />)
    : <Navigate to="/login" replace />;

  return (
    <Router>
      <Routes>
        <Route path="/login"    element={token ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
        <Route path="/register" element={token ? <Navigate to="/" /> : <Register />} />

        {/* Onboarding — semi-protected: needs token, shown before main app */}
        <Route
          path="/onboarding"
          element={
            token
              ? (onboardingDone
                  ? <Navigate to="/" replace />
                  : (
                    <ProtectedRoute onLogout={handleLogout}>
                      <OnboardingPage onComplete={handleOnboardingComplete} />
                    </ProtectedRoute>
                  ))
              : <Navigate to="/login" replace />
          }
        />

        <Route path="/"         element={homeElement} />
        <Route path="/insights" element={protect(InsightsPage)} />
        <Route path="/tasks"    element={protect(TasksPage)} />
        <Route path="/habits"   element={protect(HabitsPage)} />

        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        <Route path="*"          element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
