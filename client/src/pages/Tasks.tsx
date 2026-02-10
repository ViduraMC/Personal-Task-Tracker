import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Play, CheckCircle, Circle } from 'lucide-react';
import { cn } from '../utils/cn';
import { format } from 'date-fns';

interface Task {
    id: string;
    title: string;
    description?: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    createdAt: string;
}

export default function Tasks() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const { token } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'MEDIUM' });

    const fetchTasks = async () => {
        try {
            const response = await axios.get('http://localhost:3000/tasks', {
                headers: { Authorization: `Bearer ${token}` },
            });
            setTasks(response.data);
        } catch (error) {
            console.error('Failed to fetch tasks', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [token]);

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/tasks', newTask, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setIsModalOpen(false);
            setNewTask({ title: '', description: '', priority: 'MEDIUM' });
            fetchTasks();
        } catch (error) {
            console.error('Failed to create task', error);
        }
    };

    const handleDeleteTask = async (id: string) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            await axios.delete(`http://localhost:3000/tasks/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setTasks(tasks.filter(t => t.id !== id));
        } catch (error) {
            console.error('Failed to delete task', error);
        }
    };

    const handleStatusChange = async (id: string, status: string) => {
        try {
            await axios.patch(`http://localhost:3000/tasks/${id}`, { status }, {
                headers: { Authorization: `Bearer ${token}` },
            });
            fetchTasks();
        } catch (error) {
            console.error('Failed to update status', error);
        }
    };

    const priorityColors = {
        LOW: 'bg-blue-100 text-blue-800',
        MEDIUM: 'bg-yellow-100 text-yellow-800',
        HIGH: 'bg-red-100 text-red-800',
    };

    const statusIcons = {
        OPEN: Circle,
        IN_PROGRESS: Play,
        COMPLETED: CheckCircle,
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tasks</h1>
                    <p className="text-[var(--text-secondary)]">Manage and track your tasks</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 rounded-lg bg-[var(--primary-color)] px-4 py-2 font-medium text-white hover:bg-[var(--primary-hover)]"
                >
                    <Plus size={20} />
                    New Task
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10">Loading tasks...</div>
            ) : (
                <div className="grid gap-4">
                    {tasks.map((task) => {
                        const StatusIcon = statusIcons[task.status] || Circle;
                        return (
                            <div
                                key={task.id}
                                className="group flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-4 shadow-sm transition-all hover:shadow-md"
                            >
                                <div className="flex items-start gap-4">
                                    <button
                                        onClick={() => handleStatusChange(task.id, task.status === 'COMPLETED' ? 'OPEN' : 'COMPLETED')}
                                        className={cn(
                                            "mt-1 rounded-full p-1 transition-colors",
                                            task.status === 'COMPLETED' ? "text-green-500" : "text-gray-400 hover:text-[var(--primary-color)]"
                                        )}
                                    >
                                        <StatusIcon size={20} />
                                    </button>
                                    <div>
                                        <h3 className={cn(
                                            "font-medium text-[var(--text-primary)]",
                                            task.status === 'COMPLETED' && "line-through text-[var(--text-secondary)]"
                                        )}>{task.title}</h3>
                                        {task.description && <p className="text-sm text-[var(--text-secondary)] mt-1">{task.description}</p>}
                                        <div className="mt-2 flex items-center gap-2 text-xs">
                                            <span className={cn("px-2 py-0.5 rounded-full font-medium", priorityColors[task.priority])}>
                                                {task.priority}
                                            </span>
                                            <span className="text-[var(--text-secondary)]">• Created {format(new Date(task.createdAt), 'MMM d, yyyy')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="opacity-0 transition-opacity group-hover:opacity-100 flex items-center gap-2">
                                    <button
                                        onClick={() => handleDeleteTask(task.id)}
                                        className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Basic Create Task Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-[var(--card-bg)] p-6 shadow-xl">
                        <h2 className="text-xl font-bold mb-4">Create New Task</h2>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full rounded-lg border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] p-2 outline-none focus:border-[var(--primary-color)] placeholder-gray-400"
                                    value={newTask.title}
                                    onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Description</label>
                                <textarea
                                    className="w-full rounded-lg border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] p-2 outline-none focus:border-[var(--primary-color)] placeholder-gray-400"
                                    value={newTask.description}
                                    onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Priority</label>
                                <select
                                    className="w-full rounded-lg border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] p-2 outline-none focus:border-[var(--primary-color)]"
                                    value={newTask.priority}
                                    onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg bg-[var(--primary-color)] text-white hover:bg-[var(--primary-hover)]"
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
