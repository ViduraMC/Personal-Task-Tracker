import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { CheckSquare, Clock, TrendingUp, Calendar } from 'lucide-react';

interface DashboardStats {
    tasks: {
        total: number;
        completed: number;
        completedToday: number;
    };
    time: {
        today: number;
        week: number;
    };
}

export default function Dashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const { token, user } = useAuth();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get('http://localhost:3000/dashboard/stats', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setStats(response.data);
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [token]);

    const formatDuration = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        return `${h}h ${m}m`;
    };

    if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-[var(--text-primary)]">Hello, {user?.email?.split('@')[0]}</h1>
                <p className="text-[var(--text-secondary)]">Here's your productivity overview for today.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Tasks Completed"
                    value={stats?.tasks.completed.toString() || '0'}
                    subtitle={`Total Tasks: ${stats?.tasks.total}`}
                    icon={CheckSquare}
                    color="bg-green-100 text-green-600"
                />
                <StatCard
                    title="Tracked Today"
                    value={formatDuration(stats?.time.today || 0)}
                    subtitle="Hours spent working"
                    icon={Clock}
                    color="bg-blue-100 text-blue-600"
                />
                <StatCard
                    title="Completed Today"
                    value={stats?.tasks.completedToday.toString() || '0'}
                    subtitle="Tasks finished today"
                    icon={Calendar}
                    color="bg-purple-100 text-purple-600"
                />
                <StatCard
                    title="Weekly Activity"
                    value={formatDuration(stats?.time.week || 0)}
                    subtitle="Total time this week"
                    icon={TrendingUp}
                    color="bg-orange-100 text-orange-600"
                />
            </div>

            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 shadow-sm">
                <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
                <div className="flex gap-4">
                    {/* Shortcuts can go here */}
                    <p className="text-[var(--text-secondary)] text-sm">Navigate to Tasks to create new items or start tracking time.</p>
                </div>
            </div>
        </div>
    );
}

/**
 * Props for the StatCard component.
 */
interface StatCardProps {
    title: string;
    value: string;
    subtitle: string;
    icon: React.ElementType;
    color: string;
}

/**
 * Reusable component for displaying a single statistic.
 */
function StatCard({ title, value, subtitle, icon: Icon, color }: StatCardProps) {
    return (
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-6 shadow-sm transition-transform hover:scale-[1.02]">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-[var(--text-secondary)]">{title}</p>
                    <h3 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{value}</h3>
                </div>
                <div className={`rounded-lg p-2 ${color}`}>
                    <Icon size={24} />
                </div>
            </div>
            <p className="mt-4 text-xs text-[var(--text-secondary)]">{subtitle}</p>
        </div>
    );
}
