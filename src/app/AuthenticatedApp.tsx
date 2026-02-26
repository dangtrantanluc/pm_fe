import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { SpreadsheetView } from './components/SpreadsheetView';
import { CalendarView } from './components/CalendarView';
import { TeamView } from './components/TeamView';
import { ProjectDashboard } from './components/ProjectDashboard';
import { CreateTaskModal } from './CreateTask';
import { useProjectData } from './hooks/useProjectData';
import { ProjectItem } from './types';
import { Calendar as CalendarIcon, Filter, Download, Plus } from 'lucide-react';
import { cn } from './components/ui/utils';
import { LogworkDashboard } from './components/Logwork/LogworkDashboard';
import { AutoTaskList } from './components/AutoTask/AutoTaskList';
import { useAutoTask } from './hooks/useAutoTask';
import { LanguageProvider } from './context/LanguageContext';
import { authService } from '../service/authService';
import { ProfileSettingsView } from './components/ProfileSettingsView';

export function AuthenticatedApp() {
    // App State
    const [activeTab, setActiveTab] = useState('overview');
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'task' | 'project' | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const { items, availableUsers, addItem, updateItem, deleteItem, duplicateItem } = useProjectData();
    const { tasks: autoTasks, updateTaskStatus } = useAutoTask();

    // Get current user role and identity — reactive via useState
    const [currentUser, setCurrentUser] = useState(() => authService.getCachedUser());
    console.log("This is current userrrrr", currentUser)
    const userRole = currentUser?.roles[0];
    const currentUserId = currentUser?.id; // used to filter tasks for EMPLOYEE role

    // Re-fetch profile on mount to ensure role is always up to date from backend
    useEffect(() => {
        authService.getProfile()
            .then((profile) => setCurrentUser(profile))
            .catch(() => {
                // Fallback to cached — stays as is
            });
    }, []);

    const handleCreateTask = () => {
        setModalMode('task');
        setIsTaskModalOpen(true);
    };

    const handleCreateProject = () => {
        setModalMode('project');
        setIsTaskModalOpen(true);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':
                return <ProjectDashboard />;
            case 'tasks':
                const allTasks = items.filter(i => i.type === 'task');
                // EMPLOYEE only sees their own tasks; senior roles see all
                const isEmployee = userRole?.toUpperCase() === 'EMPLOYEE';
                const filteredTasks = isEmployee
                    ? allTasks.filter(t => t.assignee_id !== undefined && String(t.assignee_id) === String(currentUserId))
                    : allTasks;
                return (
                    <div className="flex flex-col h-full">
                        <div className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <button className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium border border-border rounded-lg hover:bg-accent transition-colors">
                                        <Filter className="w-4 h-4" />
                                        <span>Filter</span>
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <button className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                    <Download className="w-4 h-4" />
                                    <span>Export</span>
                                </button>
                                <button onClick={handleCreateTask} className="flex items-center space-x-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold hover:opacity-90 transition-opacity">
                                    <Plus className="w-4 h-4" />
                                    <span>Create Task</span>
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-hidden">
                            <SpreadsheetView
                                items={filteredTasks}
                                onUpdate={updateItem}
                                onAdd={addItem}
                                onDelete={deleteItem}
                                onDuplicate={duplicateItem}
                                availableUsers={availableUsers}
                                userRole={userRole}
                                viewType="task"
                            />
                        </div>
                    </div>
                );
            case 'projects':
                return (
                    <div className="flex flex-col h-full">
                        <div className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <button className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium border border-border rounded-lg hover:bg-accent transition-colors">
                                        <Filter className="w-4 h-4" />
                                        <span>Filter</span>
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <button className="flex items-center space-x-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                    <Download className="w-4 h-4" />
                                    <span>Export</span>
                                </button>
                                <button onClick={handleCreateProject} className="flex items-center space-x-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold hover:opacity-90 transition-opacity">
                                    <Plus className="w-4 h-4" />
                                    <span>Create Project</span>
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-hidden">
                            <SpreadsheetView
                                items={items.filter(i => i.type === 'project')}
                                onUpdate={updateItem}
                                onAdd={addItem}
                                onDelete={deleteItem}
                                onDuplicate={duplicateItem}
                                availableUsers={availableUsers}
                                userRole={userRole}
                                viewType="project"
                            />
                        </div>
                    </div>
                );
            case 'calendar':
                return <CalendarView />;
            case 'team':
                return <TeamView />;
            case 'worklog':
                console.log("This is role of user", userRole)
                return <LogworkDashboard userRole={userRole} />;
            case 'settings':
            case 'profile':
                return <ProfileSettingsView />;
            default:
                return (
                    <div className="flex items-center justify-center h-full text-muted-foreground flex-col space-y-4">
                        <div className="text-6xl opacity-20">📋</div>
                        <p className="font-medium italic">This module is coming soon...</p>
                    </div>
                );
        }
    };

    return (
        <LanguageProvider>
            <div className="flex min-h-screen bg-background text-foreground font-sans">
                <Sidebar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onCreateTask={() => setIsTaskModalOpen(true)}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />

                <main className="flex-1 lg:ml-64 flex flex-col h-screen overflow-hidden">
                    <Navbar
                        title={activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                        breadcrumbs={['Projects', 'Main Office']}
                        onNavigate={setActiveTab}
                        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
                    />

                    <div className="flex-1 overflow-hidden">
                        {renderContent()}
                    </div>


                    <CreateTaskModal
                        isOpen={isTaskModalOpen}
                        mode={modalMode}
                        onClose={() => setIsTaskModalOpen(false)}
                        onSubmit={async (data) => {
                            try {
                                // Pass through the relevant metadata separately
                                const metadata = {
                                    project_id: data.project_id,
                                    user_id: data.assignee_id ?? data.user_id,
                                    manager_id: data.manager_id ?? data.owner_id,
                                };

                                const itemData: Omit<ProjectItem, 'id'> = {
                                    name: data.title || data.name || '',
                                    description: data.description || '',
                                    result: '',
                                    issues: '',
                                    // task-specific
                                    assignee: null,
                                    assignee_id: data.assignee_id ?? data.user_id,
                                    // project-specific
                                    start_date: data.start_date || null,
                                    end_date: data.end_date || null,
                                    budget: data.budget ?? 0,
                                    owner_id: data.owner_id ?? data.manager_id,
                                    // shared
                                    priority: (data.priority ?? 'MEDIUM') as any,  // already uppercase from form
                                    status: 'To Do',
                                    type: modalMode as 'task' | 'project',
                                    taskId: undefined,
                                };
                                await addItem(itemData, metadata);
                                console.log('Item created successfully:', data);
                            } catch (error) {
                                console.error('Failed to create item:', error);
                            }
                        }}
                    />
                </main>
            </div>
        </LanguageProvider>
    );
}
