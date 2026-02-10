import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    BarChart2,
    CheckSquare,
    Clock,
    LogOut,
    Menu,
    X,
    Sun,
    Moon
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../utils/cn';

/**
 * Main Layout component that wraps authenticated pages.
 * Includes the responsive Sidebar navigation and the main content area.
 */
export default function MainLayout() {
    const { logout, user } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Navigation configuration
    const navigation = [
        { name: 'Dashboard', href: '/', icon: BarChart2 },
        { name: 'Tasks', href: '/tasks', icon: CheckSquare },
        { name: 'Time Tracker', href: '/tracker', icon: Clock },
    ];

    return (
        <div className="flex h-screen bg-[var(--bg-color)] text-[var(--text-primary)]">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar Navigation */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-30 w-64 transform bg-[var(--card-bg)] shadow-lg transition-transform duration-300 ease-in-out lg:static lg:translate-x-0",
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex h-full flex-col">
                    <div className="flex h-16 items-center justify-between px-6 border-b border-[var(--border-color)]">
                        <h1 className="text-xl font-bold text-[var(--primary-color)]">Tracker</h1>
                        <button
                            className="lg:hidden"
                            onClick={() => setIsSidebarOpen(false)}
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <nav className="flex-1 space-y-1 px-4 py-6">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                                        isActive
                                            ? "bg-[var(--primary-color)] text-white"
                                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-color)] hover:text-[var(--text-primary)]"
                                    )}
                                >
                                    <Icon size={20} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="border-t border-[var(--border-color)] p-4">
                        <div className="mb-4 px-4">
                            <p className="text-sm font-medium truncate" title={user?.email}>{user?.email}</p>
                        </div>

                        {/* Theme Toggle Button */}
                        <button
                            onClick={toggleTheme}
                            className="flex w-full items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-color)] hover:text-[var(--text-primary)] transition-colors mb-2"
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                        </button>

                        {/* Sign Out Button */}
                        <button
                            onClick={logout}
                            className="flex w-full items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                        >
                            <LogOut size={20} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex flex-1 flex-col overflow-hidden">
                <header className="flex h-16 items-center border-b border-[var(--border-color)] bg-[var(--card-bg)] px-6 lg:hidden">
                    <button onClick={() => setIsSidebarOpen(true)}>
                        <Menu size={24} />
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
