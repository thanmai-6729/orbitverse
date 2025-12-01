import { useState } from 'react';
import { BlockConfig } from '../types/pipeline';

interface HistoryState {
    blocks: BlockConfig[];
    timestamp: number;
}

export function usePipelineHistory(initialBlocks: BlockConfig[]) {
    const [history, setHistory] = useState<HistoryState[]>([
        { blocks: initialBlocks, timestamp: Date.now() }
    ]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const addToHistory = (blocks: BlockConfig[]) => {
        const newHistory = history.slice(0, currentIndex + 1);
        newHistory.push({ blocks, timestamp: Date.now() });

        // Keep only last 50 states
        if (newHistory.length > 50) {
            newHistory.shift();
        }

        setHistory(newHistory);
        setCurrentIndex(newHistory.length - 1);
    };

    const undo = (): BlockConfig[] | null => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            return history[currentIndex - 1].blocks;
        }
        return null;
    };

    const redo = (): BlockConfig[] | null => {
        if (currentIndex < history.length - 1) {
            setCurrentIndex(currentIndex + 1);
            return history[currentIndex + 1].blocks;
        }
        return null;
    };

    const canUndo = currentIndex > 0;
    const canRedo = currentIndex < history.length - 1;

    return {
        addToHistory,
        undo,
        redo,
        canUndo,
        canRedo
    };
}
