import { useState } from 'react';
import { ArrowLeft, Save, Layout } from 'lucide-react';
import { SDLCModel, SDLCPhase, PhaseVersion } from '../../types/sdlc';
import PhasePanel from './PhasePanel';

interface SDLCEditorProps {
    onBack: () => void;
}

const INITIAL_PHASES: SDLCPhase[] = [
    { id: 'p1', name: 'Requirement', description: 'Gather and document user requirements.', tasks: [], version: 1, status: 'active' },
    { id: 'p2', name: 'Analysis', description: 'Analyze requirements and determine feasibility.', tasks: [], version: 1, status: 'pending' },
    { id: 'p3', name: 'Design', description: 'Create architecture and system design.', tasks: [], version: 1, status: 'pending' },
    { id: 'p4', name: 'Implementation', description: 'Write code and build the system.', tasks: [], version: 1, status: 'pending' },
    { id: 'p5', name: 'Testing', description: 'Verify and validate the system.', tasks: [], version: 1, status: 'pending' },
    { id: 'p6', name: 'Deployment', description: 'Release the system to production.', tasks: [], version: 1, status: 'pending' },
    { id: 'p7', name: 'Maintenance', description: 'Support and improve the system.', tasks: [], version: 1, status: 'pending' },
];

export default function SDLCEditor({ onBack }: SDLCEditorProps) {
    const [model, setModel] = useState<SDLCModel>({
        phases: INITIAL_PHASES,
        lastUpdated: Date.now()
    });

    const [versions, setVersions] = useState<PhaseVersion[]>([]);

    // Mock AI Suggestion
    const handleSuggestTasks = (phaseId: string) => {
        const phase = model.phases.find(p => p.id === phaseId);
        if (!phase) return;

        const suggestions = [
            { id: crypto.randomUUID(), title: `Review ${phase.name} docs`, status: 'not-started', tools: [] },
            { id: crypto.randomUUID(), title: `Draft ${phase.name} plan`, status: 'in-progress', tools: [] },
            { id: crypto.randomUUID(), title: `Approve ${phase.name}`, status: 'blocked', tools: [] },
        ];

        const updatedPhase = {
            ...phase,
            tasks: [...phase.tasks, ...suggestions] as any
        };

        updatePhase(updatedPhase);
    };

    const updatePhase = (updatedPhase: SDLCPhase) => {
        // Save version before update
        const currentPhase = model.phases.find(p => p.id === updatedPhase.id);
        if (currentPhase) {
            setVersions(prev => [...prev, {
                phaseId: currentPhase.id,
                version: currentPhase.version,
                timestamp: Date.now(),
                data: JSON.parse(JSON.stringify(currentPhase))
            }]);
        }

        const newPhase = { ...updatedPhase, version: updatedPhase.version + 1 };

        setModel(prev => ({
            ...prev,
            phases: prev.phases.map(p => p.id === newPhase.id ? newPhase : p),
            lastUpdated: Date.now()
        }));
    };

    const handleRevertPhase = (phaseId: string) => {
        const phaseVersions = versions.filter(v => v.phaseId === phaseId).sort((a, b) => b.version - a.version);
        if (phaseVersions.length === 0) return;

        const lastVersion = phaseVersions[0];

        setModel(prev => ({
            ...prev,
            phases: prev.phases.map(p => p.id === phaseId ? lastVersion.data : p),
            lastUpdated: Date.now()
        }));

        // Remove the reverted version from history
        setVersions(prev => prev.filter(v => v !== lastVersion));
    };

    const handleSave = async () => {
        // In a real app, this would save to Supabase
        // For now, we'll just log it and show a visual indicator
        console.log('Saving SDLC model:', model);

        // Mock save delay
        const btn = document.getElementById('save-btn');
        if (btn) {
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span class="animate-spin">↻</span> Saving...';
            await new Promise(resolve => setTimeout(resolve, 1000));
            btn.innerHTML = '<span class="text-green-400">✓</span> Saved';
            setTimeout(() => {
                btn.innerHTML = originalText;
            }, 2000);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
            {/* Header */}
            <div className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-slate-200"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <Layout className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h1 className="font-semibold text-lg">SDLC Editor</h1>
                            <p className="text-xs text-slate-500">Software Development Life Cycle Manager</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">
                        Last saved: {new Date(model.lastUpdated).toLocaleTimeString()}
                    </span>
                    <button
                        id="save-btn"
                        onClick={handleSave}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors"
                    >
                        <Save className="w-4 h-4" />
                        Save Project
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-5xl mx-auto space-y-4">
                    {model.phases.map(phase => (
                        <PhasePanel
                            key={phase.id}
                            phase={phase}
                            onUpdatePhase={updatePhase}
                            onRevertPhase={handleRevertPhase}
                            onSuggestTasks={handleSuggestTasks}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
