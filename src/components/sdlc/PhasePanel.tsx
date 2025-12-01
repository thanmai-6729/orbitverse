import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Sparkles, RotateCcw } from 'lucide-react';
import { SDLCPhase, SDLCTask } from '../../types/sdlc';
import TaskList from './TaskList';
import TaskModal from './TaskModal';

interface PhasePanelProps {
    phase: SDLCPhase;
    onUpdatePhase: (phase: SDLCPhase) => void;
    onRevertPhase: (phaseId: string) => void;
    onSuggestTasks: (phaseId: string) => void;
}

export default function PhasePanel({ phase, onUpdatePhase, onRevertPhase, onSuggestTasks }: PhasePanelProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<SDLCTask | undefined>(undefined);

    const handleAddTask = (taskData: Omit<SDLCTask, 'id'> | SDLCTask) => {
        const newTask: SDLCTask = {
            ...taskData,
            id: crypto.randomUUID(),
            tools: taskData.tools || []
        } as SDLCTask;

        onUpdatePhase({
            ...phase,
            tasks: [...phase.tasks, newTask]
        });
    };

    const handleEditTask = (taskData: Omit<SDLCTask, 'id'> | SDLCTask) => {
        if (!editingTask) return;

        const updatedTasks = phase.tasks.map(t =>
            t.id === editingTask.id ? { ...taskData, id: t.id } as SDLCTask : t
        );

        onUpdatePhase({
            ...phase,
            tasks: updatedTasks
        });
        setEditingTask(undefined);
    };

    const handleDeleteTask = (taskId: string) => {
        onUpdatePhase({
            ...phase,
            tasks: phase.tasks.filter(t => t.id !== taskId)
        });
    };

    const handleReorderTasks = (newTasks: SDLCTask[]) => {
        onUpdatePhase({
            ...phase,
            tasks: newTasks
        });
    };

    const openAddModal = () => {
        setEditingTask(undefined);
        setIsModalOpen(true);
    };

    const openEditModal = (task: SDLCTask) => {
        setEditingTask(task);
        setIsModalOpen(true);
    };

    const statusColors = {
        'pending': 'bg-slate-800 text-slate-400',
        'active': 'bg-blue-900/30 text-blue-400 border-blue-800',
        'completed': 'bg-green-900/30 text-green-400 border-green-800'
    };

    return (
        <div className={`border rounded-xl transition-all duration-200 ${isExpanded ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-900 border-slate-800 hover:border-slate-700'}`}>
            <div
                className="flex items-center justify-between p-4 cursor-pointer"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3">
                    <button className="text-slate-500 hover:text-slate-300">
                        {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </button>

                    <div>
                        <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-lg text-slate-200">{phase.name}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[phase.status]}`}>
                                {phase.status}
                            </span>
                            <span className="text-xs text-slate-500 font-mono">v{phase.version}</span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">{phase.description}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <button
                        onClick={() => onSuggestTasks(phase.id)}
                        className="p-2 text-purple-400 hover:bg-purple-900/20 rounded-lg transition-colors"
                        title="Suggest tasks with AI"
                    >
                        <Sparkles className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => onRevertPhase(phase.id)}
                        className="p-2 text-slate-400 hover:bg-slate-800 rounded-lg transition-colors"
                        title="Revert to previous version"
                    >
                        <RotateCcw className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {isExpanded && (
                <div className="px-4 pb-4 animate-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between mb-4 pt-4 border-t border-slate-800">
                        <h4 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Tasks</h4>
                        <button
                            onClick={openAddModal}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Add Task
                        </button>
                    </div>

                    <TaskList
                        tasks={phase.tasks}
                        onTasksReorder={handleReorderTasks}
                        onEditTask={openEditModal}
                        onDeleteTask={handleDeleteTask}
                    />
                </div>
            )}

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={editingTask ? handleEditTask : handleAddTask}
                initialTask={editingTask}
                phaseName={phase.name}
            />
        </div>
    );
}
