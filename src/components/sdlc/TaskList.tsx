import { useMemo } from 'react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit2, Trash2, Clock, User } from 'lucide-react';
import { SDLCTask } from '../../types/sdlc';

interface TaskListProps {
    tasks: SDLCTask[];
    onTasksReorder: (tasks: SDLCTask[]) => void;
    onEditTask: (task: SDLCTask) => void;
    onDeleteTask: (taskId: string) => void;
}

interface SortableTaskItemProps {
    task: SDLCTask;
    onEdit: () => void;
    onDelete: () => void;
}

function SortableTaskItem({ task, onEdit, onDelete }: SortableTaskItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1
    };

    const statusColors = {
        'not-started': 'bg-slate-700 text-slate-300',
        'in-progress': 'bg-blue-900/50 text-blue-200 border-blue-700',
        'blocked': 'bg-red-900/50 text-red-200 border-red-700',
        'done': 'bg-green-900/50 text-green-200 border-green-700'
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`group bg-slate-800/50 border border-slate-700 rounded-lg p-3 mb-2 flex items-start gap-3 hover:border-slate-600 transition-colors ${isDragging ? 'shadow-xl ring-2 ring-blue-500/50' : ''}`}
        >
            <button
                {...attributes}
                {...listeners}
                className="mt-1 text-slate-500 hover:text-slate-300 cursor-grab active:cursor-grabbing"
            >
                <GripVertical className="w-4 h-4" />
            </button>

            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <h4 className="font-medium text-slate-200 truncate">{task.title}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[task.status]}`}>
                        {task.status.replace('-', ' ')}
                    </span>
                </div>

                {task.description && (
                    <p className="text-sm text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                )}

                <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                    {task.assignee && (
                        <div className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            <span>{task.assignee}</span>
                        </div>
                    )}
                    {task.eta && (
                        <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{task.eta}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={onEdit}
                    className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-700 rounded transition-colors"
                    title="Edit"
                >
                    <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                    onClick={onDelete}
                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded transition-colors"
                    title="Delete"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}

export default function TaskList({ tasks, onTasksReorder, onEditTask, onDeleteTask }: TaskListProps) {
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = tasks.findIndex((task) => task.id === active.id);
            const newIndex = tasks.findIndex((task) => task.id === over.id);
            onTasksReorder(arrayMove(tasks, oldIndex, newIndex));
        }
    };

    const taskIds = useMemo(() => tasks.map(t => t.id), [tasks]);

    if (tasks.length === 0) {
        return (
            <div className="text-center py-8 text-slate-500 border-2 border-dashed border-slate-800 rounded-lg">
                <p className="text-sm">No tasks in this phase yet.</p>
            </div>
        );
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
            <SortableContext
                items={taskIds}
                strategy={verticalListSortingStrategy}
            >
                <div className="space-y-2">
                    {tasks.map((task) => (
                        <SortableTaskItem
                            key={task.id}
                            task={task}
                            onEdit={() => onEditTask(task)}
                            onDelete={() => onDeleteTask(task.id)}
                        />
                    ))}
                </div>
            </SortableContext>
        </DndContext>
    );
}
