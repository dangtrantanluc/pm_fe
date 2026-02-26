import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Users,
  Clock,
  Settings,
  Layers,
  Plus,
  X
} from 'lucide-react';
import { cn } from './ui/utils';
import { useLanguage } from '../context/LanguageContext';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

const SidebarItem = ({ icon: Icon, label, active, onClick }: SidebarItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full px-4 py-3 text-sm transition-colors duration-200 group relative",
      active
        ? "bg-primary/10 text-primary border-r-2 border-primary"
        : "text-muted-foreground hover:bg-accent hover:text-foreground"
    )}
  >
    <Icon className={cn("w-5 h-5 mr-3", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
    <span className="font-medium">{label}</span>
  </button>
);

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onCreateTask?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar = ({ activeTab, setActiveTab, onCreateTask, isOpen = false, onClose }: SidebarProps) => {
  const { t } = useLanguage();

  const menuItems = [
    { id: 'overview', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'tasks', label: t('my_tasks'), icon: CheckSquare },
    { id: 'projects', label: t('projects'), icon: Layers },
    { id: 'calendar', label: t('calendar'), icon: Calendar },
    { id: 'team', label: t('team'), icon: Users },
    { id: 'worklog', label: t('logwork'), icon: Clock },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    onClose?.();
  };

  const SidebarContent = () => (
    <>
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
            <Layers className="text-primary-foreground w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-sidebar-foreground">BlueBolt</h1>
        </div>
        {/* Close button — only shown on mobile (lg:hidden) */}
        <button
          onClick={onClose}
          className="lg:hidden text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 mb-4">
        <button
          onClick={() => { onCreateTask?.(); onClose?.(); }}
          className="w-full flex items-center justify-center space-x-2 bg-primary text-primary-foreground py-2 rounded-md hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          <span>{t('create_project')}</span>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto">
        <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Main Menu
        </div>
        {menuItems.map((item) => (
          <SidebarItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            active={activeTab === item.id}
            onClick={() => handleNavClick(item.id)}
          />
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <SidebarItem
          icon={Settings}
          label={t('settings')}
          active={activeTab === 'settings'}
          onClick={() => handleNavClick('settings')}
        />
      </div>
    </>
  );

  return (
    <>
      {/* ── Desktop: always-visible fixed sidebar ── */}
      <aside className="hidden lg:flex w-64 h-screen bg-sidebar border-r border-sidebar-border flex-col fixed left-0 top-0 z-20">
        <SidebarContent />
      </aside>

      {/* ── Mobile: sliding drawer + backdrop ── */}
      {/* Backdrop */}
      <div
        className={cn(
          "lg:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Drawer */}
      <aside
        className={cn(
          "lg:hidden fixed left-0 top-0 h-screen w-64 bg-sidebar border-r border-sidebar-border flex flex-col z-40",
          "transform transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>
    </>
  );
};
