import { useState } from 'react';
import { Sparkles, Layout, Wrench, Handshake } from 'lucide-react';
import ModeSelector from './modes/ModeSelector';
import ModePreview from './modes/ModePreview';
import SDLCNotesPanel from './sdlc/SDLCNotesPanel';
import { applyMode } from '../services/modeBehavior';
import { UserMode } from '../types/mode';

interface WelcomeProps {
  onStart: () => void;
  onOpenSDLC: () => void;
  onOpenManualBuilder: () => void;
  onOpenSemiAuto: () => void;
}

export default function Welcome({ onStart, onOpenSDLC, onOpenManualBuilder, onOpenSemiAuto }: WelcomeProps) {
  const [selectedMode, setSelectedMode] = useState<UserMode>('auto');

  const handleModeChange = async (mode: UserMode) => {
    setSelectedMode(mode);
    await applyMode(mode);


  };

  const handleBuild = () => {
    if (selectedMode === 'auto') {
      onStart();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <div className="pt-8 pb-6 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/50">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Orbit Verse
                  </h1>
                  <p className="text-sm text-slate-400 mt-1">
                    AI-powered DevOps companion
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-3">
                <button
                  onClick={onStart}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium rounded-lg shadow-lg hover:shadow-blue-500/50 transition-all flex items-center gap-2 text-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  Quick Start
                </button>
                <button
                  onClick={onOpenSDLC}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-purple-500 text-slate-200 font-medium rounded-lg transition-all flex items-center gap-2 text-sm"
                >
                  <Layout className="w-4 h-4" />
                  Full SDLC
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Two Column Layout */}
        <div className="max-w-7xl mx-auto px-6 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Mode Selector & Preview (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Mode Selector Section */}
              <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 shadow-xl">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-200 mb-2">Select Your Mode</h2>
                  <p className="text-sm text-slate-400">
                    Choose how you want to work with DevOps Orbit
                  </p>
                </div>
                <ModeSelector
                  selectedMode={selectedMode}
                  onChange={handleModeChange}
                />
              </div>

              {/* Mode Preview Section */}
              <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 shadow-xl">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-200 mb-2">Mode Preview</h2>
                  <p className="text-sm text-slate-400">
                    See how your selected mode works
                  </p>
                </div>
                <ModePreview
                  mode={selectedMode}
                  onBuild={selectedMode === 'auto' ? handleBuild : selectedMode === 'manual' ? onOpenManualBuilder : onOpenSemiAuto}
                />
              </div>
            </div>

            {/* Right Column - SDLC Notes Panel (1/3 width) */}
            <div className="lg:col-span-1">
              <div className="sticky top-6">
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-slate-200 mb-1">Project Notes</h2>
                  <p className="text-xs text-slate-400">
                    Store observations across SDLC phases
                  </p>
                </div>
                <div className="h-[calc(100vh-12rem)]">
                  <SDLCNotesPanel selectedMode={selectedMode} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Features Section */}
        <div className="max-w-7xl mx-auto px-6 pb-8 mt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-200 mb-2">AI-Powered Generation</h3>
              <p className="text-sm text-slate-500">
                Describe your project and let AI generate a complete SDLC pipeline with best practices.
              </p>
            </div>

            <div className="p-6 bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl hover:border-purple-500/50 transition-all">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                <Handshake className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-200 mb-2">Semi Auto</h3>
              <p className="text-sm text-slate-500">
                Collaborate with AI at checkpoints. Review and edit AI-generated content before proceeding.
              </p>
            </div>

            <div className="p-6 bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl hover:border-pink-500/50 transition-all">
              <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center mb-4">
                <Wrench className="w-6 h-6 text-pink-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-200 mb-2">Manual Building</h3>
              <p className="text-sm text-slate-500">
                Build custom pipelines with full control over every step using drag and drop blocks.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
