import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Play, Square, AlertCircle } from 'lucide-react';

interface Task {
    id: string;
    title: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
}

interface TimeEntry {
    id: string;
    taskId: string;
    startTime: string;
    endTime?: string;
    duration?: number;
    task?: { title: string };
}

/**
 * Time Tracker Page.
 * Allows users to track time for specific tasks.
 */
export default function Tracker() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [elapsedTime, setElapsedTime] = useState(0);
    const { token } = useAuth();

    /**
     * Fetches tasks to populate the dropdown.
     */
    const fetchTasks = async () => {
        try {
            const response = await axios.get('http://localhost:3000/tasks', {
                headers: { Authorization: `Bearer ${token}` },
            });
            setTasks(response.data);
        } catch (error) {
            console.error('Failed to fetch tasks', error);
        }
    };

    // Initial load
    useEffect(() => {
        const fetchActiveTimer = async () => {
            try {
                const response = await axios.get('http://localhost:3000/time/active', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data) {
                    setActiveEntry(response.data);
                    setSelectedTaskId(response.data.taskId);
                }
            } catch (error) {
                console.error('Failed to fetch active timer', error);
            }
        };

        if (token) {
            fetchTasks();
            fetchActiveTimer();
        }
    }, [token]);

    // Timer logic
    useEffect(() => {
        let interval: any;
        if (activeEntry) {
            interval = setInterval(() => {
                const start = new Date(activeEntry.startTime).getTime();
                const now = new Date().getTime();
                setElapsedTime(Math.floor((now - start) / 1000));
            }, 1000);
        } else {
            setElapsedTime(0);
        }
        return () => clearInterval(interval);
    }, [activeEntry]);

    /**
     * Starts the timer for the selected task.
     */
    const handleStart = async () => {
        if (!selectedTaskId) return;
        try {
            const response = await axios.post('http://localhost:3000/time/start',
                { taskId: selectedTaskId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setActiveEntry({ ...response.data, taskId: selectedTaskId });
        } catch (error) {
            console.error('Failed to start timer', error);
            alert('Could not start timer. You might have one running already.');
        }
    };

    /**
     * Stops the currently active timer.
     */
    const handleStop = async () => {
        if (!activeEntry) return;
        try {
            await axios.patch(`http://localhost:3000/time/${activeEntry.id}/stop`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setActiveEntry(null);
            setElapsedTime(0);
            setSelectedTaskId('');
        } catch (error) {
            console.error('Failed to stop timer', error);
        }
    };

    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Time Tracker</h1>
                    <p className="text-[var(--text-secondary)]">Track time for your tasks</p>
                </div>
            </div>

            {/* Timer Card */}
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                        <label className="block text-sm font-medium mb-1 text-[var(--text-secondary)]">Select Task to Track</label>
                        <select
                            className="w-full rounded-lg border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--input-text)] p-2 outline-none focus:border-[var(--primary-color)] disabled:opacity-50 disabled:bg-[var(--bg-color)]"
                            value={selectedTaskId}
                            onChange={(e) => setSelectedTaskId(e.target.value)}
                            disabled={!!activeEntry}
                        >
                            <option value="">-- Choose a task --</option>
                            {tasks.filter(t => t.status !== 'COMPLETED').map(task => (
                                <option key={task.id} value={task.id}>{task.title}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="text-center">
                            <div className="text-3xl font-mono font-bold text-[var(--text-primary)]">
                                {formatDuration(elapsedTime)}
                            </div>
                            <span className="text-xs text-[var(--text-secondary)]">Current Session</span>
                        </div>

                        {activeEntry ? (
                            <button
                                onClick={handleStop}
                                className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 shadow-md transition-transform active:scale-95"
                                title="Stop Timer"
                            >
                                <Square fill="currentColor" size={20} />
                            </button>
                        ) : (
                            <button
                                onClick={handleStart}
                                disabled={!selectedTaskId}
                                className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary-color)] text-white hover:bg-[var(--primary-hover)] shadow-md transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Start Timer"
                            >
                                <Play fill="currentColor" size={20} className="ml-1" />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-[var(--border-color)] bg-blue-50 dark:bg-blue-900/20 p-4 text-blue-800 dark:text-blue-200 flex items-start gap-3">
                <AlertCircle size={20} className="mt-0.5" />
                <div>
                    <h4 className="font-medium">Note</h4>
                    <p className="text-sm opacity-90">Only one timer can be active at a time. Tasks marked as 'Completed' are not shown in the selector.</p>
                </div>
            </div>
        </div>
    );
}
