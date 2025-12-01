import { useState } from 'react';
import { Play } from 'lucide-react';
import ModeSelector from './ModeSelector';
import ModePreview from './ModePreview';
import { applyMode } from '../../services/modeBehavior';
import { UserMode } from '../../types/mode';

/**
 * ModeSelectorDemo Component
 * 
 * Full implementation of the User Types control system with navigation.
 * 
 * Props:
 * - onNavigateToPrompt: Navigate to prompt page (for Auto mode)
 * - onNavigateToManual: Navigate to manual builder (for Manual mode)
 */
interface ModeSelectorDemoProps {
  onNavigateToPrompt?: () => void;
  onNavigateToManual?: () => void;
}

export default function ModeSelectorDemo({ 
  onNavigateToPrompt, 
  onNavigateToManual
}: ModeSelectorDemoProps) {
  const [selectedMode, setSelectedMode] = useState<UserMode>('auto');

  const handleModeChange = async (mode: UserMode) => {
    setSelectedMode(mode);
    
    // Apply the mode change to the service
    await applyMode(mode);
    
    // Auto-navigate for Manual mode
    if (mode === 'manual' && onNavigateToManual) {
      onNavigateToManual();
      return;
    }
  };

  const handleBuild = () => {
    if (selectedMode === 'auto' && onNavigateToPrompt) {
      onNavigateToPrompt();
    }
    // Semi-auto mode will handle build through its own flow
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-200">User Types Control</h1>
        <p className="text-slate-400">
          Select your preferred mode for DevOps Orbit pipeline generation
        </p>
      </div>

      {/* Mode Selector */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-300">Select Mode</h2>
        <ModeSelector 
          selectedMode={selectedMode} 
          onChange={handleModeChange}
        />
      </div>

      {/* Mode Preview */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-300">Mode Preview</h2>
        <ModePreview 
          mode={selectedMode} 
          onBuild={selectedMode === 'auto' ? handleBuild : undefined}
        />
      </div>

      {/* Build Button for Auto Mode */}
      {selectedMode === 'auto' && (
        <div className="flex justify-center">
          <button
            onClick={handleBuild}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-blue-500/50 transition-all transform hover:scale-105 flex items-center gap-3"
          >
            <Play className="w-5 h-5" />
            Start Building with AI
          </button>
        </div>
      )}

      {/* Info Section */}
      <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-800">
        <h3 className="text-sm font-semibold text-slate-300 mb-2">
          Current Mode: <span className="capitalize">{selectedMode === 'semiauto' ? 'Semi Auto' : selectedMode === 'manual' ? 'Manual' : 'Fully Auto'}</span>
        </h3>
        <p className="text-xs text-slate-500">
          {selectedMode === 'auto' && 'AI will handle everything automatically. Click "Start Building with AI" to begin.'}
          {selectedMode === 'semiauto' && 'You can review and edit at each checkpoint. Use the preview above to manage checkpoints.'}
          {selectedMode === 'manual' && 'You have full control. Navigate to Manual Pipeline Builder to get started.'}
        </p>
      </div>
    </div>
  );
}

