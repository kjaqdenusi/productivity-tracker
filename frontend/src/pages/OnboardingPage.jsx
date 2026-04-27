import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveOnboarding } from '../api/api';

const GOALS = [
  { id: 'organized',   label: 'Stay organized',          icon: '📋' },
  { id: 'habits',      label: 'Build better habits',      icon: '🌱' },
  { id: 'break',       label: 'Break bad habits',         icon: '🚫' },
  { id: 'productive',  label: 'Be more productive',       icon: '⚡' },
  { id: 'health',      label: 'Improve my health',        icon: '💪' },
  { id: 'balance',     label: 'Find work life balance',   icon: '⚖️' },
];

const FOCUS_AREAS = ['Health', 'School', 'Work', 'Personal', 'Finance', 'Fitness', 'Self-Care'];

function OnboardingPage({ onComplete }) {
  const [step,        setStep]        = useState(1);
  const [goals,       setGoals]       = useState([]);
  const [focusAreas,  setFocusAreas]  = useState([]);
  const [saving,      setSaving]      = useState(false);
  const navigate = useNavigate();

  const toggleGoal = (id) =>
    setGoals(prev => prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]);

  const toggleArea = (area) =>
    setFocusAreas(prev => prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]);

  const handleFinish = async () => {
    setSaving(true);
    try {
      await saveOnboarding({ goals, focusAreas });
      onComplete();
      navigate('/');
    } catch {
      // Still navigate even if save fails
      onComplete();
      navigate('/');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-card">

        {/* Progress dots */}
        <div className="onboarding-progress">
          {[1, 2, 3].map(s => (
            <div key={s} className={`onboarding-dot ${step >= s ? 'onboarding-dot--on' : ''}`} />
          ))}
        </div>

        {step === 1 && (
          <>
            <h1 className="onboarding-title">What are your main goals?</h1>
            <p className="onboarding-sub">Pick everything that applies — we'll use this to personalize your experience.</p>
            <div className="onboarding-grid">
              {GOALS.map(g => (
                <button
                  key={g.id}
                  type="button"
                  className={`onboarding-option ${goals.includes(g.id) ? 'onboarding-option--on' : ''}`}
                  onClick={() => toggleGoal(g.id)}
                >
                  <span className="onboarding-icon">{g.icon}</span>
                  <span>{g.label}</span>
                </button>
              ))}
            </div>
            <div className="onboarding-actions">
              <button
                className="btn btn-primary"
                onClick={() => setStep(2)}
                disabled={goals.length === 0}
              >
                Next →
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="onboarding-title">What areas do you want to focus on?</h1>
            <p className="onboarding-sub">These will become your default category tags when adding tasks and habits.</p>
            <div className="onboarding-tags">
              {FOCUS_AREAS.map(area => (
                <button
                  key={area}
                  type="button"
                  className={`tag-chip tag-chip--lg ${focusAreas.includes(area) ? 'tag-chip--on' : ''}`}
                  onClick={() => toggleArea(area)}
                >
                  {area}
                </button>
              ))}
            </div>
            <div className="onboarding-actions">
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button
                className="btn btn-primary"
                onClick={() => setStep(3)}
                disabled={focusAreas.length === 0}
              >
                Next →
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="onboarding-done-icon">🎉</div>
            <h1 className="onboarding-title">You're all set!</h1>
            <p className="onboarding-sub">
              You're focused on <strong>{focusAreas.join(', ')}</strong>. Your dashboard is ready — start by adding a task or habit.
            </p>
            <div className="onboarding-summary">
              <div className="onboarding-summary-row">
                <span className="onboarding-summary-label">Your goals</span>
                <div className="onboarding-summary-tags">
                  {goals.map(id => (
                    <span key={id} className="tag-badge">
                      {GOALS.find(g => g.id === id)?.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="onboarding-summary-row">
                <span className="onboarding-summary-label">Focus areas</span>
                <div className="onboarding-summary-tags">
                  {focusAreas.map(a => (
                    <span key={a} className="tag-badge">{a}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="onboarding-actions">
              <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-primary" onClick={handleFinish} disabled={saving}>
                {saving ? 'Saving…' : 'Go to Dashboard →'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default OnboardingPage;
