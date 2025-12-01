import { useEffect, useState, useRef } from 'react';
import { Terminal, AlertCircle, CheckCircle2, Lightbulb, FileText, Code, GitBranch, Cloud, Activity, BookOpen, Edit2, Play, Check, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { generateProject, analyzePrompt, AnalysisResult } from '../lib/gemini';
import AgentTerminal from './AgentTerminal';

import { User } from '@supabase/supabase-js';

interface ProgressViewProps {
  prompt: string;
  user: User;
  onComplete: (orbitId: string) => void;
  onBack?: () => void;
}

const SDLC_PHASES = [
  { id: 'planning', label: 'Planning', icon: Lightbulb, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  { id: 'design', label: 'Design', icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { id: 'development', label: 'Development', icon: Code, color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' },
  { id: 'testing', label: 'Testing', icon: GitBranch, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
  { id: 'deployment', label: 'Deployment', icon: Cloud, color: 'text-cyan-500', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  { id: 'monitoring', label: 'Monitoring', icon: Activity, color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
  { id: 'documentation', label: 'Docs', icon: BookOpen, color: 'text-slate-500', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
];

type Phase = 'init' | 'planning' | 'design' | 'development' | 'complete';

export default function ProgressView({ prompt, user, onComplete, onBack }: ProgressViewProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [currentPhase, setCurrentPhase] = useState<Phase>('init');
  const [currentSDLCIndex, setCurrentSDLCIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Analysis Data
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [editedChecklist, setEditedChecklist] = useState<string[]>([]);
  const [editedTools, setEditedTools] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  const generatedRef = useRef<boolean>(false);
  const orbitIdRef = useRef<string | null>(null);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  };

  // Initial Setup and Planning Phase
  useEffect(() => {
    if (generatedRef.current) return;
    generatedRef.current = true;

    const init = async () => {
      try {
        addLog('🚀 Starting Gemini 2.5 Agent...');
        setCurrentPhase('planning');
        setCurrentSDLCIndex(0); // Planning

        // 1. Create initial record
        if (!user) throw new Error('No user found');

        const { data: orbit, error: createError } = await supabase
          .from('orbits')
          .insert({
            user_id: user.id,
            prompt,
            status: 'processing',
            tools: ['gemini-2.5', 'react', 'tailwindcss'],
            artifacts: {}
          })
          .select()
          .single();

        if (createError) throw createError;
        if (!orbit) throw new Error('Failed to create orbit');
        orbitIdRef.current = orbit.id;

        addLog(`✅ Orbit created: ${orbit.id}`);
        addLog('🧠 Analyzing requirements...');

        // 2. Analyze Prompt
        const analysisResult = await analyzePrompt(prompt);
        setAnalysis(analysisResult);
        setEditedChecklist(analysisResult.checklist);
        setEditedTools(analysisResult.tools);

        addLog('📋 Plan generated. Waiting for user approval...');
      } catch (err: any) {
        console.error(err);
        setError(err.message);
        addLog(`❌ Error: ${err.message}`);
      }
    };

    init();
  }, [prompt, user]);

  const handleApprovePlan = () => {
    addLog('✅ Plan approved by user.');
    setCurrentPhase('design');
    setCurrentSDLCIndex(1); // Design
    addLog('🎨 Reviewing design and tools...');
  };

  const handleApproveDesign = () => {
    addLog('✅ Design approved by user.');
    setCurrentPhase('development');
    setCurrentSDLCIndex(2); // Development
    startDevelopment();
  };

  const startDevelopment = async () => {
    if (!orbitIdRef.current || !analysis) return;

    try {
      addLog('👨‍💻 Starting development phase...');

      // Construct context from approved plan
      const context = `
        Archetype: ${analysis.archetype}
        Approved Tools: ${editedTools.join(', ')}
        Key Features to Implement:
        ${editedChecklist.map(item => `- ${item}`).join('\n')}
      `;

      // Simulate phase progression during generation
      const phaseInterval = setInterval(() => {
        setCurrentSDLCIndex(prev => {
          if (prev < SDLC_PHASES.length - 1) {
            const nextPhase = SDLC_PHASES[prev + 1];
            addLog(`👉 Entering phase: ${nextPhase.label}`);
            return prev + 1;
          }
          return prev;
        });
      }, 4000);

      const result = await generateProject(prompt, () => {
        // Optional: pipe raw logs if needed
      }, context);

      clearInterval(phaseInterval);
      setCurrentSDLCIndex(SDLC_PHASES.length - 1); // Ensure we hit Docs
      addLog('✨ Generation complete! Finalizing...');

      // Save results
      const { error: updateError } = await supabase
        .from('orbits')
        .update({
          status: 'completed',
          artifacts: {
            files: result.files,
            explanation: result.explanation
          },
          archetype: analysis.archetype
        })
        .eq('id', orbitIdRef.current);

      if (updateError) throw updateError;

      addLog('💾 Project saved to database.');
      setCurrentPhase('complete');

      setTimeout(() => {
        if (orbitIdRef.current) {
          onComplete(orbitIdRef.current);
        }
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setError(err.message);
      addLog(`❌ Error: ${err.message}`);
    }
  };

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-red-900 mb-2">Generation Failed</h3>
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
        <div className="mt-6 h-96">
          <AgentTerminal logs={logs} currentPhase={currentPhase} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Back Button Header */}
      {onBack && (
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
            title="Back to prompt"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-200">Full Auto Mode</h1>
            <p className="text-sm text-slate-400">AI is building your project automatically</p>
          </div>
        </div>
      )}

      {/* SDLC Phase Stepper */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-sm">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-slate-800 -z-10" />
          {SDLC_PHASES.map((phase, index) => {
            const isActive = index === currentSDLCIndex;
            const isCompleted = index < currentSDLCIndex;
            const isPending = index > currentSDLCIndex;

            return (
              <div key={phase.id} className="flex flex-col items-center gap-3 relative group">
                <div
                  className={`
                    w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500
                    ${isActive ? `${phase.bg} ${phase.border} border-2 scale-110 shadow-[0_0_20px_rgba(0,0,0,0.3)]` : ''}
                    ${isCompleted ? 'bg-slate-800 border-slate-700 border text-slate-400' : ''}
                    ${isPending ? 'bg-slate-900 border-slate-800 border text-slate-600' : ''}
                  `}
                >
                  {isCompleted ? <CheckCircle2 className="w-6 h-6 text-green-500" /> :
                    <phase.icon className={`w-6 h-6 ${isActive ? phase.color : isPending ? 'text-slate-600' : ''}`} />}
                </div>
                <div className="text-center">
                  <span className={`text-sm font-medium ${isActive ? 'text-slate-200' : 'text-slate-500'}`}>{phase.label}</span>
                  {isActive && <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap"><span className="text-xs text-blue-400 animate-pulse">Processing...</span></div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interactive Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
            {currentPhase === 'planning' && <Lightbulb className="w-6 h-6 text-amber-500" />}
            {currentPhase === 'design' && <FileText className="w-6 h-6 text-blue-500" />}
            {(currentPhase === 'development' || currentPhase === 'complete') && <Code className="w-6 h-6 text-green-500" />}

            <h2 className="text-xl font-semibold text-slate-100">
              {currentPhase === 'planning' && 'Review Plan'}
              {currentPhase === 'design' && 'Review Design'}
              {currentPhase === 'development' && 'Building Project'}
              {currentPhase === 'complete' && 'Complete'}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto min-h-[300px]">
            {currentPhase === 'planning' && analysis && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Project Archetype</label>
                  <div className="p-3 bg-slate-800 rounded-lg text-slate-200 border border-slate-700">
                    {analysis.archetype}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-400">Proposed Features</label>
                    <button onClick={() => setIsEditing(!isEditing)} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                      <Edit2 className="w-3 h-3" /> {isEditing ? 'Done' : 'Edit'}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {editedChecklist.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 bg-slate-800/50 rounded border border-slate-700/50">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        {isEditing ? (
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => {
                              const newChecklist = [...editedChecklist];
                              newChecklist[i] = e.target.value;
                              setEditedChecklist(newChecklist);
                            }}
                            className="flex-1 bg-transparent outline-none text-slate-200"
                          />
                        ) : (
                          <span className="text-slate-300">{item}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentPhase === 'design' && analysis && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-400">Recommended Tools</label>
                    <button onClick={() => setIsEditing(!isEditing)} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                      <Edit2 className="w-3 h-3" /> {isEditing ? 'Done' : 'Edit'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {editedTools.map((tool, i) => (
                      <div key={i} className="p-3 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-between">
                        {isEditing ? (
                          <input
                            type="text"
                            value={tool}
                            onChange={(e) => {
                              const newTools = [...editedTools];
                              newTools[i] = e.target.value;
                              setEditedTools(newTools);
                            }}
                            className="flex-1 bg-transparent outline-none text-slate-200"
                          />
                        ) : (
                          <span className="text-slate-200 font-medium">{tool}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(currentPhase === 'development' || currentPhase === 'complete') && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <div className="relative">
                  <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center animate-pulse">
                    <Code className="w-8 h-8 text-blue-400" />
                  </div>
                  {currentPhase === 'complete' && (
                    <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-medium text-slate-200">
                    {currentPhase === 'complete' ? 'Build Complete!' : 'Generating Code...'}
                  </h3>
                  <p className="text-sm text-slate-400 max-w-xs mx-auto mt-2">
                    {currentPhase === 'complete'
                      ? 'Your project is ready. Redirecting to results...'
                      : 'The agent is writing files, configuring dependencies, and setting up the environment.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
            {currentPhase === 'planning' && (
              <button
                onClick={handleApprovePlan}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors"
              >
                Approve Plan <Play className="w-4 h-4" />
              </button>
            )}
            {currentPhase === 'design' && (
              <button
                onClick={handleApproveDesign}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg transition-colors"
              >
                Start Building <Play className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Terminal */}
        <div className="h-[500px] bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-xl flex flex-col">
          <div className="bg-slate-800/50 px-4 py-3 flex items-center justify-between border-b border-slate-700/50">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium text-slate-300">Agent Terminal</span>
            </div>
          </div>
          <div className="p-4 flex-1 overflow-hidden">
            <AgentTerminal logs={logs} />
          </div>
        </div>
      </div>
    </div>
  );
}
