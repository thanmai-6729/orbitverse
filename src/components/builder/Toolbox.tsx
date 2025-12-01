import { TOOLBOX_ITEMS, ToolboxItem } from '../../types/pipeline';
import { Plus } from 'lucide-react';

interface ToolboxProps {
    onAddBlock: (type: ToolboxItem) => void;
}

export default function Toolbox({ onAddBlock }: ToolboxProps) {
    return (
        <div className="h-full bg-slate-900 border-r border-slate-800 flex flex-col">
            <div className="p-4 border-b border-slate-800 bg-slate-800/50">
                <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wide">
                    SDLC Blocks
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                    Drag or click to add to canvas
                </p>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {TOOLBOX_ITEMS.map((item) => (
                    <button
                        key={item.type}
                        onClick={() => onAddBlock(item)}
                        className="w-full p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500 rounded-lg transition-all text-left group"
                        draggable
                        onDragStart={(e) => {
                            e.dataTransfer.setData('blockType', item.type);
                            e.dataTransfer.effectAllowed = 'copy';
                        }}
                    >
                        <div className="flex items-start gap-3">
                            <div className="text-2xl flex-shrink-0">{item.icon}</div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-sm font-medium text-slate-200 group-hover:text-blue-400 transition-colors">
                                    {item.label}
                                </h3>
                                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                    {item.description}
                                </p>
                                <div className="flex items-center gap-1 mt-2">
                                    <Plus className="w-3 h-3 text-slate-600" />
                                    <span className="text-xs text-slate-600">Click to add</span>
                                </div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            <div className="p-3 border-t border-slate-800 bg-slate-800/30">
                <div className="text-xs text-slate-500 space-y-1">
                    <p>💡 <strong>Tip:</strong> Drag blocks to canvas</p>
                    <p>🔗 Connect blocks sequentially</p>
                    <p>⚙️ Configure in right panel</p>
                </div>
            </div>
        </div>
    );
}
