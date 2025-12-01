import { BlockConfig, TOOLBOX_ITEMS } from '../../types/pipeline';
import { X, Plus, Trash2, AlertCircle } from 'lucide-react';
import { useState } from 'react';

interface InspectorProps {
    block: BlockConfig | null;
    onUpdateBlock: (id: string, updates: Partial<BlockConfig>) => void;
    onClose: () => void;
    validationErrors: string[];
}

export default function Inspector({ block, onUpdateBlock, onClose, validationErrors }: InspectorProps) {
    const [newEnvKey, setNewEnvKey] = useState('');
    const [newEnvValue, setNewEnvValue] = useState('');
    const [newTool, setNewTool] = useState('');

    if (!block) {
        return (
            <div className="h-full bg-slate-900 border-l border-slate-800 flex items-center justify-center">
                <div className="text-center text-slate-600 p-6">
                    <p className="text-sm">No block selected</p>
                    <p className="text-xs mt-2">Click a block on the canvas to edit its properties</p>
                </div>
            </div>
        );
    }

    const toolboxItem = TOOLBOX_ITEMS.find(item => item.type === block.type);

    const handleAddEnvVar = () => {
        if (newEnvKey && newEnvValue) {
            onUpdateBlock(block.id, {
                env: { ...block.env, [newEnvKey]: newEnvValue }
            });
            setNewEnvKey('');
            setNewEnvValue('');
        }
    };

    const handleRemoveEnvVar = (key: string) => {
        const newEnv = { ...block.env };
        delete newEnv[key];
        onUpdateBlock(block.id, { env: newEnv });
    };

    const handleAddTool = () => {
        if (newTool && !block.tools.includes(newTool)) {
            onUpdateBlock(block.id, {
                tools: [...block.tools, newTool]
            });
            setNewTool('');
        }
    };

    const handleRemoveTool = (tool: string) => {
        onUpdateBlock(block.id, {
            tools: block.tools.filter(t => t !== tool)
        });
    };

    return (
        <div className="h-full bg-slate-900 border-l border-slate-800 flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 bg-slate-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xl">{toolboxItem?.icon}</span>
                    <div>
                        <h2 className="text-sm font-semibold text-slate-200">Properties</h2>
                        <p className="text-xs text-slate-500 capitalize">{block.type} Block</p>
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-slate-300 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Validation Errors */}
            {validationErrors.length > 0 && (
                <div className="p-3 bg-red-500/10 border-b border-red-500/20">
                    {validationErrors.map((error, index) => (
                        <div key={index} className="flex items-start gap-2 text-xs text-red-400 mb-1">
                            <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Name */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Block Name *
                    </label>
                    <input
                        type="text"
                        value={block.name}
                        onChange={(e) => onUpdateBlock(block.id, { name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="Enter block name"
                    />
                </div>

                {/* Description */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Description
                    </label>
                    <textarea
                        value={block.metadata?.description || ''}
                        onChange={(e) => onUpdateBlock(block.id, {
                            metadata: { ...block.metadata, description: e.target.value }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                        rows={3}
                        placeholder="Describe this block's purpose"
                    />
                </div>

                {/* Tools */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Tools *
                    </label>
                    <div className="space-y-2">
                        {block.tools.map((tool, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200">
                                    {tool}
                                </div>
                                <button
                                    onClick={() => handleRemoveTool(tool)}
                                    className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-red-400 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newTool}
                                onChange={(e) => setNewTool(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddTool()}
                                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                                placeholder="Add tool..."
                            />
                            <button
                                onClick={handleAddTool}
                                disabled={!newTool}
                                className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Scripts */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Pre-Script
                    </label>
                    <textarea
                        value={block.scripts.pre}
                        onChange={(e) => onUpdateBlock(block.id, {
                            scripts: { ...block.scripts, pre: e.target.value }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500 transition-colors resize-none"
                        rows={2}
                        placeholder="Commands to run before main script"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Main Script *
                    </label>
                    <textarea
                        value={block.scripts.main}
                        onChange={(e) => onUpdateBlock(block.id, {
                            scripts: { ...block.scripts, main: e.target.value }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500 transition-colors resize-none"
                        rows={4}
                        placeholder="Main execution command"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Post-Script
                    </label>
                    <textarea
                        value={block.scripts.post || ''}
                        onChange={(e) => onUpdateBlock(block.id, {
                            scripts: { ...block.scripts, post: e.target.value }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 font-mono focus:outline-none focus:border-blue-500 transition-colors resize-none"
                        rows={2}
                        placeholder="Commands to run after main script"
                    />
                </div>

                {/* Environment Variables */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Environment Variables
                    </label>
                    <div className="space-y-2">
                        {Object.entries(block.env).map(([key, value]) => (
                            <div key={key} className="flex items-center gap-2">
                                <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm">
                                    <span className="text-blue-400 font-mono">{key}</span>
                                    <span className="text-slate-600 mx-2">=</span>
                                    <span className="text-slate-300">{value}</span>
                                </div>
                                <button
                                    onClick={() => handleRemoveEnvVar(key)}
                                    className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-red-400 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="text"
                                value={newEnvKey}
                                onChange={(e) => setNewEnvKey(e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                                placeholder="KEY"
                            />
                            <input
                                type="text"
                                value={newEnvValue}
                                onChange={(e) => setNewEnvValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddEnvVar()}
                                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                                placeholder="value"
                            />
                        </div>
                        <button
                            onClick={handleAddEnvVar}
                            disabled={!newEnvKey || !newEnvValue}
                            className="w-full p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-300 text-sm rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Add Variable
                        </button>
                    </div>
                </div>

                {/* Metadata */}
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Estimated Duration (days)
                    </label>
                    <input
                        type="number"
                        value={block.metadata?.estimatedDuration || 0}
                        onChange={(e) => onUpdateBlock(block.id, {
                            metadata: { ...block.metadata, estimatedDuration: parseInt(e.target.value) || 0 }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                        min="0"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                        Owner
                    </label>
                    <input
                        type="text"
                        value={block.metadata?.owner || ''}
                        onChange={(e) => onUpdateBlock(block.id, {
                            metadata: { ...block.metadata, owner: e.target.value }
                        })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="Team or person responsible"
                    />
                </div>
            </div>
        </div>
    );
}
