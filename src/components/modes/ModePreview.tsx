import { useState, useEffect } from 'react';
import {
  Play,
  CheckCircle2,
  Edit2,
  HelpCircle,
  Loader2
} from 'lucide-react';
import { UserMode } from '../../types/mode';

/**
 * ModePreview Component
 * 
 * Shows example flows for each mode demonstrating how the UI adapts:
 * - Auto: Single "Start Build" CTA with progress bar and live AI log
 * - Semi-Auto: Stepper with editable checkpoints where user approves/edits
 * - Manual: Full form editor with "Ask AI" contextual help button
 */

interface ModePreviewProps {
  /** The mode to preview */
  mode: UserMode;
  /** Optional className for styling */
  className?: string;
  /** Callback for build action (Auto mode) */
  onBuild?: () => void;
  /** Callback when semi-auto checkpoint is completed */
  onCheckpointComplete?: (checkpointId: string) => void;
}

interface Checkpoint {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'editing';
  canEdit: boolean;
  content?: string;
  aiGenerated?: boolean;
}

export default function ModePreview({ mode, className = '', onBuild, onCheckpointComplete }: ModePreviewProps) {
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);

  // Initialize checkpoints for semi-auto mode
  useEffect(() => {
    if (mode === 'semiauto') {
      setCheckpoints([
        {
          id: 'design',
          label: 'Design Phase',
          status: 'pending',
          canEdit: true,
          content: '',
          aiGenerated: false
        },
        {
          id: 'build',
          label: 'Build Phase',
          status: 'pending',
          canEdit: true,
          content: '',
          aiGenerated: false
        },
        {
          id: 'test',
          label: 'Test Phase',
          status: 'pending',
          canEdit: true,
          content: '',
          aiGenerated: false
        }
      ]);
      setLogs([]);
      setProgress(0);
      setIsRunning(false);
    } else {
      setCheckpoints([]);
      setLogs([]);
      setProgress(0);
      setIsRunning(false);
    }
  }, [mode]);

  // Simulate AI generation when checkpoint becomes active
  useEffect(() => {
    if (mode === 'semiauto') {
      const activeCheckpoint = checkpoints.find(cp => cp.status === 'active' && !cp.aiGenerated);
      if (activeCheckpoint && !isRunning) {
        setIsRunning(true);
        setLogs([`[AI] Generating content for ${activeCheckpoint.label}...`]);

        // Simulate AI generation
        setTimeout(() => {
          const generatedContent = `AI-generated ${activeCheckpoint.label.toLowerCase()} content:\n\n- Architecture design\n- Component structure\n- Data flow diagrams\n- Technology stack recommendations`;

          setCheckpoints((prev) =>
            prev.map((cp) =>
              cp.id === activeCheckpoint.id
                ? { ...cp, content: generatedContent, aiGenerated: true }
                : cp
            )
          );

          setLogs((logs) => [...logs, `[AI] ${activeCheckpoint.label} content generated successfully`]);
          setIsRunning(false);
        }, 2000);
      }
    }
  }, [checkpoints, mode, isRunning]);

  // Simulate progress for auto mode
  useEffect(() => {
    if (mode === 'auto' && isRunning && progress < 100) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            setIsRunning(false);
            return 100;
          }
          return prev + 2;
        });

        // Add log entries
        if (progress % 20 === 0) {
          setLogs((prev) => [
            ...prev,
            `[AI] Processing step ${Math.floor(progress / 20) + 1}...`
          ]);
        }
      }, 200);

      return () => clearInterval(interval);
    }
  }, [mode, isRunning, progress]);

  const handleStartBuild = () => {
    if (onBuild) {
      onBuild();
    } else {
      setIsRunning(true);
      setProgress(0);
      setLogs(['[AI] Starting automated build pipeline...']);
    }
  };



  const handleCheckpointEdit = (checkpointId: string) => {
    setCheckpoints((prev) =>
      prev.map((cp) =>
        cp.id === checkpointId ? { ...cp, status: 'editing' } : cp
      )
    );
  };

  const handleCheckpointApprove = (checkpointId: string) => {
    setCheckpoints((prev) => {
      const updated = prev.map((cp) => {
        if (cp.id === checkpointId) {
          return { ...cp, status: 'completed' as const };
        }
        return cp;
      });

      // Activate next checkpoint
      const currentIndex = prev.findIndex((p) => p.id === checkpointId);
      const nextIndex = currentIndex + 1;
      if (nextIndex < updated.length) {
        updated[nextIndex].status = 'active';
        setLogs((logs) => [...logs, `[Checkpoint] ${updated[nextIndex].label} is now active`]);
      } else {
        // All checkpoints completed
        setLogs((logs) => [...logs, '[Semi-Auto] All checkpoints completed!']);
      }

      return updated;
    });

    // Notify parent of checkpoint completion
    if (onCheckpointComplete) {
      onCheckpointComplete(checkpointId);
    }
  };

  const handleAskAI = () => {
    // TODO: Hook this to your AI service
    // Example: await callAIContextualHelp(context);
    alert('AI Help: This would call your contextual AI service with the current form state.');
  };

  // Auto Mode Preview
  if (mode === 'auto') {
    return (
      <div className={`mode-preview-auto ${className} p-6 bg-slate-900/50 rounded-xl border border-slate-800`}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-200">Fully Automatic Mode</h3>
            <span className="text-xs text-slate-500">No user intervention required</span>
          </div>

          {/* Start Build Button */}
          <button
            onClick={handleStartBuild}
            disabled={isRunning}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Building...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Start Building with AI
              </>
            )}
          </button>

          {/* Progress Bar */}
          {isRunning && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-slate-400">
                <span>Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Live AI Log */}
          {isRunning && logs.length > 0 && (
            <div className="mt-4 p-4 bg-slate-950 rounded-lg border border-slate-800 max-h-48 overflow-y-auto">
              <div className="space-y-1 font-mono text-xs">
                {logs.map((log, idx) => (
                  <div key={idx} className="text-green-400">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hook point comment */}
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-xs text-blue-400">
              <strong>Hook Point:</strong> Connect "Start Build" to your AI pipeline service.
              The progress bar and logs should update from real-time AI responses.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Semi-Auto Mode Preview
  if (mode === 'semiauto') {
    const hasStarted = checkpoints.some(cp => cp.status !== 'pending');
    const allCompleted = checkpoints.every(cp => cp.status === 'completed');

    return (
      <div className={`mode-preview-semiauto ${className} p-6 bg-slate-900/50 rounded-xl border border-slate-800`}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-200">Semi-Automatic Mode</h3>
            <span className="text-xs text-slate-500">User checkpoints enabled</span>
          </div>

          {/* Start Button */}
          {!hasStarted && (
            <button
              onClick={onBuild}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              Open Semi-Auto Builder
            </button>
          )}

          {/* Progress Indicator */}
          {hasStarted && !allCompleted && (
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-purple-400">
                {isRunning && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {isRunning ? 'AI is generating content...' : 'Review and approve checkpoints to continue'}
                </span>
              </div>
            </div>
          )}

          {/* Completion Message */}
          {allCompleted && (
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">All checkpoints completed successfully!</span>
              </div>
            </div>
          )}

          {/* Live Log */}
          {hasStarted && logs.length > 0 && (
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 max-h-32 overflow-y-auto">
              <div className="space-y-1 font-mono text-xs">
                {logs.map((log, idx) => (
                  <div key={idx} className="text-purple-400">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stepper */}
          <div className="space-y-3">
            {checkpoints.map((checkpoint, index) => {
              const isActive = checkpoint.status === 'active';
              const isCompleted = checkpoint.status === 'completed';
              const isEditing = checkpoint.status === 'editing';

              return (
                <div
                  key={checkpoint.id}
                  className={`
                    p-4 rounded-lg border-2 transition-all
                    ${isActive ? 'border-purple-500 bg-purple-500/10' : ''}
                    ${isCompleted ? 'border-green-500/50 bg-green-500/5' : ''}
                    ${checkpoint.status === 'pending' ? 'border-slate-700 bg-slate-800/50' : ''}
                    ${isEditing ? 'border-amber-500 bg-amber-500/10' : ''}
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`
                          w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm
                          ${isCompleted ? 'bg-green-500 text-white' : ''}
                          ${isActive ? 'bg-purple-500 text-white' : ''}
                          ${checkpoint.status === 'pending' ? 'bg-slate-700 text-slate-400' : ''}
                          ${isEditing ? 'bg-amber-500 text-white' : ''}
                        `}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          index + 1
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-slate-200">{checkpoint.label}</div>
                        <div className="text-xs text-slate-400">
                          {isActive && 'AI generated, awaiting your review'}
                          {isCompleted && 'Approved and completed'}
                          {checkpoint.status === 'pending' && 'Waiting...'}
                          {isEditing && 'Editing in progress'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isActive && checkpoint.aiGenerated && (
                        <>
                          <button
                            onClick={() => handleCheckpointEdit(checkpoint.id)}
                            className="p-2 text-amber-400 hover:bg-amber-500/20 rounded-lg transition-colors"
                            aria-label={`Edit ${checkpoint.label}`}
                            title="Edit this checkpoint"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleCheckpointApprove(checkpoint.id)}
                            className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors"
                            aria-label={`Approve ${checkpoint.label}`}
                            title="Approve and continue"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {isActive && !checkpoint.aiGenerated && (
                        <div className="text-xs text-slate-500">Waiting for AI generation...</div>
                      )}
                      {isEditing && (
                        <button
                          onClick={() => handleCheckpointApprove(checkpoint.id)}
                          className="px-3 py-1 text-sm bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                        >
                          Save & Continue
                        </button>
                      )}
                    </div>
                  </div>

                  {/* AI Generated Content Display */}
                  {isActive && checkpoint.aiGenerated && checkpoint.content && !isEditing && (
                    <div className="mt-3 p-3 bg-slate-950 rounded border border-slate-700">
                      <div className="text-xs text-slate-400 mb-2">AI Generated Content:</div>
                      <pre className="text-sm text-slate-300 whitespace-pre-wrap font-mono">
                        {checkpoint.content}
                      </pre>
                    </div>
                  )}

                  {/* Editable content area */}
                  {isEditing && (
                    <div className="mt-3 p-3 bg-slate-950 rounded border border-slate-700">
                      <textarea
                        className="w-full bg-slate-900 text-slate-200 p-2 rounded border border-slate-700 focus:border-amber-500 focus:outline-none text-sm font-mono"
                        rows={6}
                        placeholder="Edit the AI-generated content here..."
                        defaultValue={checkpoint.content || 'AI-generated content for this checkpoint...'}
                        onChange={(e) => {
                          setCheckpoints((prev) =>
                            prev.map((cp) =>
                              cp.id === checkpoint.id ? { ...cp, content: e.target.value } : cp
                            )
                          );
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Hook point comment */}
          <div className="mt-4 p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
            <p className="text-xs text-purple-400">
              <strong>Hook Point:</strong> Each checkpoint should call your AI service to generate content.
              User edits should be saved and passed to the next checkpoint.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Manual Mode Preview
  return (
    <div className={`mode-preview-manual ${className} p-6 bg-slate-900/50 rounded-xl border border-slate-800`}>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-200">Manual Mode</h3>
          <span className="text-xs text-slate-500">Full user control</span>
        </div>

        {/* Form Editor */}
        <div className="space-y-4">
          {/* Start Button */}
          <button
            onClick={onBuild}
            className="w-full px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-semibold rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Open Manual Builder
          </button>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Project Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-amber-500 focus:outline-none"
              placeholder="Enter project name..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Configuration
            </label>
            <textarea
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 focus:border-amber-500 focus:outline-none font-mono text-sm"
              rows={6}
              placeholder="Enter your configuration..."
              defaultValue={`{
  "version": "1.0",
  "steps": [
    "design",
    "build",
    "test"
  ]
}`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Dependencies
            </label>
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2 bg-slate-800 rounded border border-slate-700">
                <input type="checkbox" className="rounded" defaultChecked />
                <span className="text-sm text-slate-300">React 18.3.1</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-800 rounded border border-slate-700">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-slate-300">TypeScript 5.5.3</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-slate-800 rounded border border-slate-700">
                <input type="checkbox" className="rounded" defaultChecked />
                <span className="text-sm text-slate-300">Tailwind CSS 3.4.1</span>
              </div>
            </div>
          </div>

          {/* Ask AI Help Button */}
          <div className="flex items-center justify-end pt-2">
            <button
              onClick={handleAskAI}
              className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-400 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <HelpCircle className="w-4 h-4" />
              Ask AI for Help
            </button>
          </div>
        </div>

        {/* Hook point comment */}
        <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
          <p className="text-xs text-amber-400">
            <strong>Hook Point:</strong> "Ask AI" button should call your AI service with the current form context.
            AI provides suggestions but doesn't auto-generate - user maintains full control.
          </p>
        </div>
      </div>
    </div>
  );
}

