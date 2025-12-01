import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Edit2 } from 'lucide-react';
import { BlockConfig, SAMPLE_PIPELINE, ToolboxItem } from '../types/pipeline';
import { validatePipeline, exportPipelineJSON, exportPipelineYAML, generateScaffoldZip } from '../utils/pipelineUtils';
import { usePipelineHistory } from '../hooks/usePipelineHistory';
import Toolbox from '../components/builder/Toolbox';
import Canvas from '../components/builder/Canvas';
import Inspector from '../components/builder/Inspector';
import Toolbar from '../components/builder/Toolbar';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import GitHubPushDialog from '../components/GitHubPushDialog';
import ChatInterface from '../components/chat/ChatInterface';
import { GeneratedFile } from '../lib/gemini';


interface ManualBuilderProps {
    onBack: () => void;
}

export default function ManualBuilder({ onBack }: ManualBuilderProps) {
    const [pipelineName, setPipelineName] = useState('My Pipeline');
    const [pipelineDescription, setPipelineDescription] = useState('');
    const [blocks, setBlocks] = useState<BlockConfig[]>([]);
    const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [isSetup, setIsSetup] = useState(false);
    const [isGitHubDialogOpen, setIsGitHubDialogOpen] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const { addToHistory, undo, redo, canUndo, canRedo } = usePipelineHistory(blocks);

    // Validation
    const validationErrors = validatePipeline(blocks);
    const errorsByBlock = new Map<string, string[]>();
    validationErrors.forEach(error => {
        const errors = errorsByBlock.get(error.blockId) || [];
        errors.push(error.message);
        errorsByBlock.set(error.blockId, errors);
    });

    const validationStatus = validationErrors.length === 0
        ? 'valid'
        : validationErrors.some(e => e.severity === 'error')
            ? 'error'
            : 'warning';

    // Load sample pipeline on mount
    useEffect(() => {
        // Only load sample if we haven't set up yet (or if we want to start with a sample)
        // For now, we start empty or with sample based on logic.
        // If we want to force setup, we don't load sample immediately or we load it but wait for setup confirmation.
        setBlocks(SAMPLE_PIPELINE.blocks);
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'z' && !e.shiftKey) {
                    e.preventDefault();
                    handleUndo();
                } else if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
                    e.preventDefault();
                    handleRedo();
                } else if (e.key === 's') {
                    e.preventDefault();
                    handleSave();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [blocks]);

    const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleAddBlock = useCallback((item: ToolboxItem, position?: { x: number; y: number }) => {
        const newBlock: BlockConfig = {
            id: `${item.type}-${Date.now()}`,
            type: item.type,
            name: item.label,
            tools: [...item.defaultTools],
            scripts: { pre: '', main: '' },
            env: {},
            position: position || { x: 100, y: blocks.length * 150 + 100 },
            connections: [],
            required: true,
            metadata: {
                description: item.description
            }
        };

        const newBlocks = [...blocks, newBlock];
        setBlocks(newBlocks);
        addToHistory(newBlocks);
        setSelectedBlockId(newBlock.id);
        showNotification(`Added ${item.label} block`, 'success');
    }, [blocks, addToHistory]);

    const handleUpdateBlock = useCallback((id: string, updates: Partial<BlockConfig>) => {
        const newBlocks = blocks.map(block =>
            block.id === id ? { ...block, ...updates } : block
        );
        setBlocks(newBlocks);
        addToHistory(newBlocks);
    }, [blocks, addToHistory]);

    const handleDeleteBlock = useCallback((id: string) => {
        const newBlocks = blocks.filter(block => block.id !== id);
        setBlocks(newBlocks);
        addToHistory(newBlocks);
        if (selectedBlockId === id) {
            setSelectedBlockId(null);
        }
        showNotification('Block deleted', 'info');
    }, [blocks, selectedBlockId, addToHistory]);

    const handleDuplicateBlock = useCallback((id: string) => {
        const blockToDuplicate = blocks.find(b => b.id === id);
        if (!blockToDuplicate) return;

        const newBlock: BlockConfig = {
            ...blockToDuplicate,
            id: `${blockToDuplicate.type}-${Date.now()}`,
            name: `${blockToDuplicate.name} (Copy)`,
            position: {
                x: blockToDuplicate.position.x + 50,
                y: blockToDuplicate.position.y + 50
            },
            connections: []
        };

        const newBlocks = [...blocks, newBlock];
        setBlocks(newBlocks);
        addToHistory(newBlocks);
        setSelectedBlockId(newBlock.id);
        showNotification('Block duplicated', 'success');
    }, [blocks, addToHistory]);

    const handleUndo = () => {
        const previousBlocks = undo();
        if (previousBlocks) {
            setBlocks(previousBlocks);
            showNotification('Undo successful', 'info');
        }
    };

    const handleRedo = () => {
        const nextBlocks = redo();
        if (nextBlocks) {
            setBlocks(nextBlocks);
            showNotification('Redo successful', 'info');
        }
    };

    const handleSave = () => {
        // In a real app, this would save to backend/database
        localStorage.setItem('pipeline', JSON.stringify({ name: pipelineName, description: pipelineDescription, blocks }));
        showNotification('Pipeline saved successfully', 'success');
    };

    const handleExportJSON = () => {
        const json = exportPipelineJSON(blocks, pipelineName, pipelineDescription);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pipelineName.toLowerCase().replace(/\s+/g, '-')}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showNotification('JSON exported successfully', 'success');
    };

    const handleExportYAML = () => {
        const yaml = exportPipelineYAML(blocks, pipelineName, pipelineDescription);
        const blob = new Blob([yaml], { type: 'text/yaml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pipelineName.toLowerCase().replace(/\s+/g, '-')}.yaml`;
        a.click();
        URL.revokeObjectURL(url);
        showNotification('YAML exported successfully', 'success');
    };

    const handleExportScaffold = async () => {
        const blob = await generateScaffoldZip(blocks, pipelineName);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${pipelineName.toLowerCase().replace(/\s+/g, '-')}-scaffold.md`;
        a.click();
        URL.revokeObjectURL(url);
        showNotification('Scaffold downloaded successfully', 'success');
    };

    const handleRunLocally = () => {
        if (validationErrors.some(e => e.severity === 'error')) {
            showNotification('Please fix validation errors before running', 'error');
            return;
        }
        // Simulate local run
        showNotification('Pipeline simulation started (feature coming soon)', 'info');
    };

    const handleAskAI = () => {
        setIsChatOpen(true);
    };

    const handlePushToGitHub = () => {
        setIsGitHubDialogOpen(true);
    };

    const handleStartProject = () => {
        if (!pipelineName.trim()) return;
        setIsSetup(true);
    };

    const getGeneratedFiles = (): GeneratedFile[] => {
        return [
            {
                path: 'pipeline.json',
                content: exportPipelineJSON(blocks, pipelineName, pipelineDescription)
            },
            {
                path: 'README.md',
                content: `# ${pipelineName}\n\n${pipelineDescription}\n\n## Pipeline Configuration\nThis project was generated with Orbit Verse Manual Builder.\n\n### Blocks\n${blocks.map(b => `- ${b.name} (${b.type})`).join('\n')}`
            }
        ];
    };

    if (!isSetup) {
        return (
            <div className="h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-amber-600 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                            <Edit2 className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-200">New Manual Pipeline</h1>
                        <p className="text-slate-400 mt-2">Design your custom DevOps pipeline from scratch</p>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6 shadow-2xl">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Pipeline Name</label>
                            <input
                                type="text"
                                value={pipelineName}
                                onChange={(e) => setPipelineName(e.target.value)}
                                placeholder="e.g., CI/CD Workflow"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:border-amber-500 focus:outline-none transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                            <textarea
                                value={pipelineDescription}
                                onChange={(e) => setPipelineDescription(e.target.value)}
                                placeholder="Describe the purpose of this pipeline..."
                                rows={4}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:border-amber-500 focus:outline-none transition-colors resize-none"
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={onBack}
                                className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleStartProject}
                                disabled={!pipelineName.trim()}
                                className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all shadow-lg hover:shadow-amber-500/25"
                            >
                                Start Designing
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const selectedBlock = blocks.find(b => b.id === selectedBlockId) || null;
    const selectedBlockErrors = selectedBlockId ? errorsByBlock.get(selectedBlockId) || [] : [];

    return (
        <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
            {/* Header with Back Button and Toolbar */}
            <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-lg font-semibold text-slate-200">{pipelineName || 'Manual Builder'}</h1>
                        <p className="text-xs text-slate-400">Design your custom pipeline</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Toolbar
                        onSave={handleSave}
                        onExportJSON={handleExportJSON}
                        onExportYAML={handleExportYAML}
                        onExportScaffold={handleExportScaffold}
                        onRunLocally={handleRunLocally}
                        onAskAI={handleAskAI}
                        onUndo={handleUndo}
                        onRedo={handleRedo}
                        canUndo={canUndo}
                        canRedo={canRedo}
                        validationStatus={validationStatus}
                        errorCount={validationErrors.filter(e => e.severity === 'error').length}
                        onPushToGitHub={handlePushToGitHub}
                    />
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 overflow-hidden">
                <PanelGroup direction="horizontal" className="h-full">
                    {/* Toolbox */}
                    <Panel defaultSize={15} minSize={12} maxSize={25}>
                        <Toolbox onAddBlock={(item) => handleAddBlock(item)} />
                    </Panel>

                    <PanelResizeHandle className="w-1 bg-slate-800 hover:bg-blue-500 transition-colors cursor-col-resize" />

                    {/* Canvas */}
                    <Panel defaultSize={60} minSize={40}>
                        <Canvas
                            blocks={blocks}
                            selectedBlockId={selectedBlockId}
                            onSelectBlock={setSelectedBlockId}
                            onUpdateBlock={handleUpdateBlock}
                            onDeleteBlock={handleDeleteBlock}
                            onDuplicateBlock={handleDuplicateBlock}
                            onAddBlock={(type, position) => {
                                const item = SAMPLE_PIPELINE.blocks.find(b => b.type === type);
                                if (item) {
                                    handleAddBlock({ type: item.type, label: item.name, icon: '📦', description: '', defaultTools: item.tools, requiredFields: [] }, position);
                                }
                            }}
                            validationErrors={errorsByBlock}
                        />
                    </Panel>

                    <PanelResizeHandle className="w-1 bg-slate-800 hover:bg-blue-500 transition-colors cursor-col-resize" />

                    {/* Inspector */}
                    <Panel defaultSize={25} minSize={20} maxSize={35}>
                        <Inspector
                            block={selectedBlock}
                            onUpdateBlock={handleUpdateBlock}
                            onClose={() => setSelectedBlockId(null)}
                            validationErrors={selectedBlockErrors}
                        />
                    </Panel>
                </PanelGroup>
            </div>

            {/* Notification Toast */}
            {notification && (
                <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg shadow-lg animate-in slide-in-from-bottom-5 fade-in ${notification.type === 'success' ? 'bg-green-600' :
                    notification.type === 'error' ? 'bg-red-600' :
                        'bg-blue-600'
                    } text-white`}>
                    {notification.message}
                </div>
            )}

            <GitHubPushDialog
                isOpen={isGitHubDialogOpen}
                onClose={() => setIsGitHubDialogOpen(false)}
                files={getGeneratedFiles()}
                defaultRepoName={pipelineName.toLowerCase().replace(/[^a-z0-9]/g, '-')}
            />

            <ChatInterface
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                context={`Manual Pipeline Builder Context:
Pipeline Name: ${pipelineName}
Description: ${pipelineDescription}
Current Blocks: ${blocks.map(b => `${b.name} (${b.type})`).join(', ')}
Selected Block: ${selectedBlock ? `${selectedBlock.name} (${selectedBlock.type})` : 'None'}
Validation Errors: ${validationErrors.map(e => e.message).join('; ')}`}
            />
        </div>
    );
}
