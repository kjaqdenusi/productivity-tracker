import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import { getMe, getHabits, getHabitLogs } from '../api/api';
import { isLoggedToday } from '../utils/helpers';

function Layout({ children, onLogout }) {
  const [username, setUsername] = useState('');
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    getMe().then(u => setUsername(u.username)).catch(() => {});

    Promise.all([getHabits(), getHabitLogs()])
      .then(([habits, logs]) => {
        if (habits.length === 0) return;
        const anyLoggedToday = habits.some(h => isLoggedToday(logs, h.id));
        if (!anyLoggedToday) {
          setShowBanner(true);
          // Also fire a browser notification if the user enabled them
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Productivity Tracker', {
              body: "Don't forget to log your habits today!",
            });
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="layout">
      <Navbar username={username} onLogout={onLogout} />
      {showBanner && (
        <div className="notif-banner">
          <span>Don't forget to log your habits today!</span>
          <button className="notif-dismiss" onClick={() => setShowBanner(false)}>✕</button>
        </div>
      )}
      <main className="page-content">{children}</main>
    </div>
  );
}

export default Layout;
