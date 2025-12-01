import { useState, useEffect } from 'react';
import { History } from 'lucide-react';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';
import Auth from './components/Auth.tsx';
import Welcome from './components/Welcome.tsx';

import PromptPage from './components/PromptPage.tsx';
import ProgressView from './components/ProgressView.tsx';
import ResultsView from './components/ResultsView.tsx';
import HistorySidebar from './components/HistorySidebar.tsx';
import SDLCEditor from './components/sdlc/SDLCEditor';
import ChatInterface from './components/chat/ChatInterface';
import ManualBuilder from './pages/ManualBuilder';
import SemiAutoBuilder from './pages/SemiAutoBuilder';

type View = 'welcome' | 'prompt' | 'progress' | 'results' | 'sdlc' | 'manual-builder' | 'semi-auto-builder';

interface HistoryItem {
  id: string;
  prompt: string;
  archetype: string;
  created_at: string;
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [currentView, setCurrentView] = useState<View>('welcome');
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [currentOrbitId, setCurrentOrbitId] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: string, session: Session | null) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleStart = () => {
    setCurrentView('prompt');
  };

  const handleOpenSDLC = () => {
    setCurrentView('sdlc');
  };

  const handleOpenManualBuilder = () => {
    setCurrentView('manual-builder');
  };

  const handleOpenSemiAutoBuilder = () => {
    setCurrentView('semi-auto-builder');
  };

  const handleGenerate = (prompt: string) => {
    setCurrentPrompt(prompt);
    setCurrentView('progress');
  };

  const handleComplete = (orbitId: string) => {
    setCurrentOrbitId(orbitId);
    setCurrentView('results');
  };

  const handleBack = () => {
    if (currentView === 'results') {
      setCurrentView('prompt');
    } else {
      setCurrentView('welcome');
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setCurrentOrbitId(item.id);
    setCurrentPrompt(item.prompt);
    setCurrentView('results');
    setShowHistory(false);
  };

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 relative">
      {currentView !== 'welcome' && currentView !== 'manual-builder' && currentView !== 'semi-auto-builder' && (
        <button
          onClick={() => setShowHistory(true)}
          className="fixed top-6 right-6 z-30 w-12 h-12 bg-slate-900 border border-slate-800 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center group hover:border-blue-500/50"
          title="View History"
        >
          <History className="w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors" />
        </button>
      )}

      {currentView === 'welcome' && <Welcome onStart={handleStart} onOpenSDLC={handleOpenSDLC} onOpenManualBuilder={handleOpenManualBuilder} onOpenSemiAuto={handleOpenSemiAutoBuilder} />}

      {currentView === 'prompt' && (
        <PromptPage onGenerate={handleGenerate} onBack={handleBack} />
      )}

      {currentView === 'progress' && session?.user && (
        <ProgressView prompt={currentPrompt} user={session.user} onComplete={handleComplete} onBack={handleBack} />
      )}

      {currentView === 'results' && (
        <ResultsView orbitId={currentOrbitId} onBack={handleBack} />
      )}

      {currentView === 'sdlc' && (
        <SDLCEditor onBack={handleBack} />
      )}

      {currentView === 'manual-builder' && (
        <ManualBuilder onBack={handleBack} />
      )}

      {currentView === 'semi-auto-builder' && (
        <SemiAutoBuilder onBack={handleBack} />
      )}

      <HistorySidebar
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        onSelectHistory={handleSelectHistory}
      />

      {/* Chat Assistance */}
      {currentView !== 'welcome' && currentView !== 'manual-builder' && currentView !== 'semi-auto-builder' && (
        <ChatInterface
          context={`Current View: ${currentView}. ${currentPrompt ? `User Prompt: ${currentPrompt}` : ''} ${currentOrbitId ? `Orbit ID: ${currentOrbitId}` : ''}`}
        />
      )}
    </div>
  );
}

export default App;