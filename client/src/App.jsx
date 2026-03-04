import React, { useEffect } from 'react';
import { useAuthStore } from './stores/authStore.js';
import AuthScreen from './components/layout/AuthScreen.jsx';
import OnboardingScreen from './components/layout/OnboardingScreen.jsx';
import Shell from './components/layout/Shell.jsx';

export default function App() {
  const { user, loading, init } = useAuthStore();

  useEffect(() => { init(); }, [init]);

  if (loading) {
    return (
      <div className="h-screen bg-pds-bg flex items-center justify-center">
        <div className="text-center">
          <div className="text-pds-cyan text-2xl font-heading font-bold mb-2">PDS</div>
          <div className="text-pds-text-dim text-sm">Initializing systems...</div>
        </div>
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  // Check if user has completed onboarding (has active panels set)
  if (!user.active_panels || user.active_panels.length === 0) {
    return <OnboardingScreen />;
  }

  return <Shell />;
}
