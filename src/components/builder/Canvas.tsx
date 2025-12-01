import { useState, useRef, useEffect } from 'react';
import { BlockConfig, TOOLBOX_ITEMS } from '../../types/pipeline';
import { Trash2, Copy, Link } from 'lucide-react';

interface CanvasProps {
    blocks: BlockConfig[];
    selectedBlockId: string | null;
    onSelectBlock: (id: string | null) => void;
    onUpdateBlock: (id: string, updates: Partial<BlockConfig>) => void;
    onDeleteBlock: (id: string) => void;
    onDuplicateBlock: (id: string) => void;
    onAddBlock: (type: string, position: { x: number; y: number }) => void;
    validationErrors: Map<string, string[]>;
}

const GRID_SIZE = 20;

export default function Canvas({
    blocks,
    selectedBlockId,
    onSelectBlock,
    onUpdateBlock,
    onDeleteBlock,
    onDuplicateBlock,
    onAddBlock,
    validationErrors
}: CanvasProps) {
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [draggingBlock, setDraggingBlock] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const [isSpacePressed, setIsSpacePressed] = useState(false);
    const canvasRef = useRef<HTMLDivElement>(null);

    const snapToGrid = (value: number): number => {
        return Math.round(value / GRID_SIZE) * GRID_SIZE;
    };

    // Handle space key for panning mode
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space' && !e.repeat) {
                e.preventDefault();
                setIsSpacePressed(true);
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                setIsSpacePressed(false);
                setIsPanning(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const handleBlockMouseDown = (e: React.MouseEvent, blockId: string) => {
        if (e.button !== 0 || isSpacePressed) return;

        const block = blocks.find(b => b.id === blockId);
        if (!block) return;

        setDraggingBlock(blockId);
        setDragOffset({
            x: e.clientX - block.position.x * zoom - pan.x,
            y: e.clientY - block.position.y * zoom - pan.y
        });
        onSelectBlock(blockId);
        e.stopPropagation();
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isPanning) {
            const deltaX = e.clientX - panStart.x;
            const deltaY = e.clientY - panStart.y;
            setPan(prev => ({
                x: prev.x + deltaX,
                y: prev.y + deltaY
            }));
            setPanStart({ x: e.clientX, y: e.clientY });
        } else if (draggingBlock) {
            const newX = snapToGrid((e.clientX - dragOffset.x - pan.x) / zoom);
            const newY = snapToGrid((e.clientY - dragOffset.y - pan.y) / zoom);

            onUpdateBlock(draggingBlock, {
                position: { x: Math.max(0, newX), y: Math.max(0, newY) }
            });
        }
    };

    const handleMouseUp = () => {
        setDraggingBlock(null);
        setIsPanning(false);
    };

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
            e.preventDefault();
            setIsPanning(true);
            setPanStart({ x: e.clientX, y: e.clientY });
        }
    };

    const handleWheel = (e: React.WheelEvent) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            setZoom(prev => Math.max(0.5, Math.min(2, prev + delta)));
        } else {
            setPan(prev => ({
                x: prev.x - e.deltaX,
                y: prev.y - e.deltaY
            }));
        }
    };

    const handleCanvasDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const blockType = e.dataTransfer.getData('blockType');

        if (blockType && canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            const x = snapToGrid((e.clientX - rect.left - pan.x) / zoom);
            const y = snapToGrid((e.clientY - rect.top - pan.y) / zoom);

            onAddBlock(blockType, { x: Math.max(0, x), y: Math.max(0, y) });
        }
    };

    const handleCanvasDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleCanvasClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget && !isPanning) {
            onSelectBlock(null);
        }
    };

    const getBlockIcon = (type: string): string => {
        const item = TOOLBOX_ITEMS.find(t => t.type === type);
        return item?.icon || '📦';
    };

    const hasErrors = (blockId: string): boolean => {
        return validationErrors.has(blockId) && (validationErrors.get(blockId)?.length || 0) > 0;
    };

    const handleResetView = () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    };

    return (
        <div className="h-full bg-slate-950 relative overflow-hidden">
            {/* Zoom Controls */}
            <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                <div className="flex gap-2 bg-slate-900 border border-slate-800 rounded-lg p-2">
                    <button
                        onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-sm transition-colors"
                        title="Zoom Out"
                    >
                        −
                    </button>
                    <span className="px-3 py-1 text-slate-400 text-sm min-w-[60px] text-center">
                        {Math.round(zoom * 100)}%
                    </span>
                    <button
                        onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-sm transition-colors"
                        title="Zoom In"
                    >
                        +
                    </button>
                </div>
                <button
                    onClick={handleResetView}
                    className="px-3 py-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-300 rounded-lg text-xs transition-colors"
                    title="Reset View"
                >
                    Reset View
                </button>
            </div>

            {/* Pan Mode Indicator */}
            {(isSpacePressed || isPanning) && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg shadow-lg">
                    {isPanning ? '🖐️ Panning...' : '🖐️ Pan Mode (Hold Space + Drag)'}
                </div>
            )}

            {/* Help Text */}
            <div className="absolute bottom-4 left-4 z-10 px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-lg text-xs text-slate-400">
                <div className="space-y-1">
                    <div><strong>Space + Drag</strong> or <strong>Middle Click</strong> to pan</div>
                    <div><strong>Scroll</strong> to pan • <strong>Ctrl + Scroll</strong> to zoom</div>
                </div>
            </div>

            {/* Canvas */}
            <div
                ref={canvasRef}
                className={`w-full h-full relative ${isSpacePressed || isPanning ? 'cursor-grab' : 'cursor-default'
                    } ${isPanning ? 'cursor-grabbing' : ''}`}
                style={{
                    backgroundImage: `radial-gradient(circle, #334155 1px, transparent 1px)`,
                    backgroundSize: `${GRID_SIZE * zoom}px ${GRID_SIZE * zoom}px`,
                    backgroundPosition: `${pan.x}px ${pan.y}px`
                }}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
                onDrop={handleCanvasDrop}
                onDragOver={handleCanvasDragOver}
                onClick={handleCanvasClick}
            >
                {/* Connection Lines */}
                <svg className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
                    {blocks.map(block =>
                        block.connections.map(targetId => {
                            const target = blocks.find(b => b.id === targetId);
                            if (!target) return null;

                            const startX = block.position.x * zoom + 120 * zoom + pan.x;
                            const startY = block.position.y * zoom + 40 * zoom + pan.y;
                            const endX = target.position.x * zoom + 120 * zoom + pan.x;
                            const endY = target.position.y * zoom + pan.y;

                            return (
                                <g key={`${block.id}-${targetId}`}>
                                    <line
                                        x1={startX}
                                        y1={startY}
                                        x2={endX}
                                        y2={endY}
                                        stroke="#3b82f6"
                                        strokeWidth="2"
                                        markerEnd="url(#arrowhead)"
                                    />
                                </g>
                            );
                        })
                    )}
                    <defs>
                        <marker
                            id="arrowhead"
                            markerWidth="10"
                            markerHeight="10"
                            refX="9"
                            refY="3"
                            orient="auto"
                        >
                            <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
                        </marker>
                    </defs>
                </svg>

                {/* Blocks */}
                {blocks.map(block => (
                    <div
                        key={block.id}
                        className={`absolute cursor-move select-none transition-shadow ${selectedBlockId === block.id
                            ? 'ring-2 ring-blue-500 shadow-lg shadow-blue-500/50'
                            : hasErrors(block.id)
                                ? 'ring-2 ring-red-500'
                                : 'hover:ring-2 hover:ring-slate-600'
                            }`}
                        style={{
                            left: `${block.position.x * zoom + pan.x}px`,
                            top: `${block.position.y * zoom + pan.y}px`,
                            width: `${240 * zoom}px`,
                            transform: `scale(${zoom})`,
                            transformOrigin: 'top left',
                            zIndex: selectedBlockId === block.id ? 10 : 2
                        }}
                        onMouseDown={(e) => handleBlockMouseDown(e, block.id)}
                    >
                        <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
                            {/* Block Header */}
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <span className="text-xl flex-shrink-0">{getBlockIcon(block.type)}</span>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-sm font-medium text-slate-200 truncate">
                                            {block.name}
                                        </h3>
                                        <p className="text-xs text-slate-500 capitalize">{block.type}</p>
                                    </div>
                                </div>
                                {hasErrors(block.id) && (
                                    <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0" title="Has validation errors" />
                                )}
                            </div>

                            {/* Block Info */}
                            <div className="space-y-1 text-xs text-slate-400">
                                {block.tools.length > 0 && (
                                    <div className="flex items-center gap-1">
                                        <span className="text-slate-600">Tools:</span>
                                        <span className="truncate">{block.tools.join(', ')}</span>
                                    </div>
                                )}
                                {block.scripts.main && (
                                    <div className="flex items-center gap-1">
                                        <span className="text-slate-600">Script:</span>
                                        <code className="text-blue-400 truncate">{block.scripts.main}</code>
                                    </div>
                                )}
                            </div>

                            {/* Block Actions */}
                            <div className="flex items-center gap-1 mt-3 pt-2 border-t border-slate-700">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDuplicateBlock(block.id);
                                    }}
                                    className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-blue-400 transition-colors"
                                    title="Duplicate"
                                >
                                    <Copy className="w-3 h-3" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                    }}
                                    className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-green-400 transition-colors"
                                    title="Connect"
                                >
                                    <Link className="w-3 h-3" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteBlock(block.id);
                                    }}
                                    className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-red-400 transition-colors ml-auto"
                                    title="Delete"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {blocks.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-slate-600">
                            <p className="text-lg font-medium mb-2">Empty Canvas</p>
                            <p className="text-sm">Drag blocks from the toolbox or drop them here</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
