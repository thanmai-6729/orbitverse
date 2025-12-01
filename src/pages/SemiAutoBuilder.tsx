// SemiAutoBuilder.tsx - Reimplemented with proper state and logic
import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Loader2, Edit2, Sparkles, Github, Download } from 'lucide-react';
import { GeneratedFile, analyzePrompt, generateProject } from '../lib/gemini';
import EnhancedCodePreview from '../components/EnhancedCodePreview';
import JSZip from 'jszip';
import GitHubPushDialog from '../components/GitHubPushDialog';
import ChatInterface from '../components/chat/ChatInterface';

interface SemiAutoBuilderProps {
  onBack: () => void;
}

interface Checkpoint {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'editing';
  description: string;
  content?: string;
  files?: GeneratedFile[];
}

const INITIAL_CHECKPOINTS: Checkpoint[] = [
  {
    id: 'requirements',
    label: 'Requirements Analysis',
    status: 'active',
    description: 'Define the core requirements and scope of the project.',
    content: 'Project: Modern Web Application\nStack: React, TypeScript, Tailwind\nFeatures: Authentication, Dashboard, Data Visualization',
  },
  {
    id: 'architecture',
    label: 'System Architecture',
    status: 'pending',
    description: 'Design the component structure and data flow.',
  },
  {
    id: 'implementation',
    label: 'Code Implementation',
    status: 'pending',
    description: 'Generate the actual code based on the design.',
  },
];

export default function SemiAutoBuilder({ onBack }: SemiAutoBuilderProps) {
  // --- Core state -------------------------------------------------------
  const [isSetup, setIsSetup] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectPrompt, setProjectPrompt] = useState('');
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>(INITIAL_CHECKPOINTS);
  const [activeCheckpointId, setActiveCheckpointId] = useState<string>('requirements');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [viewMode, setViewMode] = useState<'code' | 'preview' | 'split'>('split');
  const [isGitHubDialogOpen, setIsGitHubDialogOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const activeCheckpoint = checkpoints.find(c => c.id === activeCheckpointId);

  // --- Handlers ----------------------------------------------------------
  const handleStartProject = () => {
    if (!projectName.trim() || !projectPrompt.trim()) return;
    // Inject user prompt into the first checkpoint's content
    setCheckpoints(prev =>
      prev.map(c =>
        c.id === 'requirements'
          ? { ...c, content: `Project: ${projectName}\n\nDescription:\n${projectPrompt}\n\nKey Requirements:\n- [ ] ` }
          : c
      )
    );
    setIsSetup(true);
  };

  const handleCheckpointContentChange = (newContent: string) => {
    setCheckpoints(prev =>
      prev.map(c =>
        c.id === activeCheckpointId
          ? { ...c, content: newContent }
          : c
      )
    );
  };

  const handleNext = async () => {
    if (!activeCheckpoint) return;
    setIsGenerating(true);

    try {
      if (activeCheckpoint.id === 'requirements') {
        // Phase 1 -> 2: Analyze Requirements -> Architecture
        const analysis = await analyzePrompt(activeCheckpoint.content || '');
        const architectureContent = `Archetype: ${analysis.archetype}\n\nRecommended Stack:\n${analysis.tools.map(t => `- ${t}`).join('\n')}\n\nKey Features:\n${analysis.checklist.map(c => `- [ ] ${c}`).join('\n')}`;

        setCheckpoints(prev => prev.map(c => {
          if (c.id === 'requirements') return { ...c, status: 'completed' };
          if (c.id === 'architecture') return { ...c, status: 'active', content: architectureContent };
          return c;
        }));
        setActiveCheckpointId('architecture');

      } else if (activeCheckpoint.id === 'architecture') {
        // Phase 2 -> 3: Architecture -> Code
        // We pass the architecture content as the prompt
        // We can also pass the original requirements for more context if needed, but architecture should be self-contained enough.

        // We'll use a dummy onChunk for now as we don't display streaming text in the UI yet
        const result = await generateProject(activeCheckpoint.content || '', (chunk) => { });

        setGeneratedFiles(result.files);

        setCheckpoints(prev => prev.map(c => {
          if (c.id === 'architecture') return { ...c, status: 'completed' };
          if (c.id === 'implementation') return { ...c, status: 'active', content: result.explanation };
          return c;
        }));
        setActiveCheckpointId('implementation');
      } else if (activeCheckpoint.id === 'implementation') {
        // Just mark as completed
        setCheckpoints(prev => prev.map(c => {
          if (c.id === 'implementation') return { ...c, status: 'completed' };
          return c;
        }));
      }
    } catch (error) {
      console.error("Generation failed", error);
      // You might want to show an error message to the user here
      alert("An error occurred during generation. Please check the console or try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedFiles.length) return;
    const zip = new JSZip();
    generatedFiles.forEach(file => {
      const path = file.path.startsWith('/') ? file.path.slice(1) : file.path;
      zip.file(path, file.content);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'semi-auto-project.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Render -----------------------------------------------------------
  if (!isSetup) {
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
              <Edit2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-200">New Semi-Auto Project</h1>
            <p className="text-slate-400 mt-2">Collaborate with AI to build your perfect application</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6 shadow-2xl">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Project Name</label>
              <input
                type="text"
                value={projectName}
                onChange={e => setProjectName(e.target.value)}
                placeholder="e.g., My Awesome Dashboard"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:border-purple-500 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">What do you want to build?</label>
              <textarea
                value={projectPrompt}
                onChange={e => setProjectPrompt(e.target.value)}
                placeholder="Describe your project features, tech stack, and goals..."
                rows={4}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:border-purple-500 focus:outline-none transition-colors resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={onBack} className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg transition-colors">
                Cancel
              </button>
              <button
                onClick={handleStartProject}
                disabled={!projectName.trim() || !projectPrompt.trim()}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all shadow-lg hover:shadow-purple-500/25"
              >
                Start Building
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-slate-200">{projectName || 'Semi-Auto Builder'}</h1>
            <p className="text-xs text-slate-400">Collaborative AI Development</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsChatOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI
          </button>
          {generatedFiles.length > 0 && (
            <>
              <button
                onClick={() => setIsGitHubDialogOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 text-slate-200 rounded-lg hover:bg-slate-700 border border-slate-700 text-sm font-medium"
              >
                <Github className="w-4 h-4" />
                Push
              </button>
              <button onClick={handleDownload} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 text-sm font-medium">
                <Download className="w-4 h-4" />
                Download
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left Sidebar - Checkpoints */}
        <div className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col">
          <div className="p-4 border-b border-slate-800">
            <h2 className="font-semibold text-slate-200">Development Steps</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {checkpoints.map((step, idx) => (
              <div
                key={step.id}
                className={`p-4 rounded-xl border transition-all ${step.status === 'active'
                  ? 'bg-blue-500/10 border-blue-500/50 ring-1 ring-blue-500/20'
                  : step.status === 'completed'
                    ? 'bg-slate-800/50 border-green-500/30'
                    : 'bg-slate-900 border-slate-800 opacity-50'
                  }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step.status === 'completed' ? 'bg-green-500 text-white' : step.status === 'active' ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400'}`}
                  >
                    {step.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className={`font-medium ${step.status === 'active' ? 'text-blue-400' : 'text-slate-200'}`}>{step.label}</span>
                </div>
                <p className="text-xs text-slate-400 ml-9">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Center - Workspace */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
          {activeCheckpointId === 'implementation' && generatedFiles.length > 0 ? (
            <EnhancedCodePreview files={generatedFiles} mode={viewMode} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-6 shadow-xl border border-slate-800">
                {isGenerating ? (
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                ) : (
                  <Edit2 className="w-8 h-8 text-slate-600" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-slate-200 mb-2">
                {isGenerating ? 'AI is Working...' : activeCheckpoint?.label}
              </h2>
              <p className="text-slate-400 max-w-md mb-8">
                {isGenerating ? 'Generating content based on your requirements. This may take a moment.' : activeCheckpoint?.description}
              </p>
              {!isGenerating && activeCheckpoint && (
                <div className="w-full max-w-2xl bg-slate-900 rounded-xl border border-slate-800 p-4 text-left">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Current Context</label>
                    <span className="text-xs text-blue-400">Editable</span>
                  </div>
                  <textarea
                    className="w-full h-64 bg-slate-950 border border-slate-800 rounded-lg p-4 text-slate-300 font-mono text-sm focus:border-blue-500 focus:outline-none resize-none"
                    value={activeCheckpoint.content || ''}
                    onChange={(e) => handleCheckpointContentChange(e.target.value)}
                  />
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleNext}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      Generate &amp; Continue
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <GitHubPushDialog
        isOpen={isGitHubDialogOpen}
        onClose={() => setIsGitHubDialogOpen(false)}
        files={generatedFiles}
        defaultRepoName="semi-auto-project"
      />
      <ChatInterface
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        context={`Semi-Auto Builder Context:\nProject Name: ${projectName}\nProject Description: ${projectPrompt}\nCurrent Checkpoint: ${activeCheckpoint?.label} (${activeCheckpoint?.status})\nCheckpoint Description: ${activeCheckpoint?.description}\nCurrent Content: ${activeCheckpoint?.content}`}
      />
    </div>
  );
}
