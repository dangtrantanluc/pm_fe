import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, Users, Clock, CheckCircle2, AlertCircle, DollarSign, Briefcase } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { cn } from './ui/utils';
import { useProjectData } from '../hooks/useProjectData';
import { useLanguage } from '../context/LanguageContext';
import { ProjectItem } from '../types';
import { MyStatsWidget } from './Dashboard/MyStatsWidget';
import { TeamPerformanceWidget } from './Dashboard/TeamPerformanceWidget';
import { useLogwork } from '../hooks/useLogwork';
import { useState } from 'react';
import { QuickLogModal } from './Logwork/QuickLogModal';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const StatCard = ({ title, value, change, trend, icon: Icon }: any) => (
  <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-primary/5 rounded-lg">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      {change && (
        <div className={cn(
          "flex items-center text-xs font-bold px-2 py-1 rounded-full",
          trend === 'up' ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50"
        )}>
          {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
          {change}
        </div>
      )}
    </div>
    <h4 className="text-muted-foreground text-sm font-medium mb-1">{title}</h4>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);

export const ProjectDashboard = () => {
  const { items } = useProjectData();
  const { t, language } = useLanguage();
  const { stats, teamStatus, addLogEntry } = useLogwork();
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [userRole] = useState<'employee' | 'manager'>('employee'); // In real app, get from auth context

  // Derived Data
  const tasks = items.filter(i => i.type === 'task');
  const projects = items.filter(i => i.type === 'project');

  const totalCost = useMemo(() => items.reduce((sum, item) => sum + (item.totalCost || 0), 0), [items]);
  const tasksCompleted = useMemo(() => tasks.filter(t => t.status === 'Done').length, [tasks]);

  // Chart Data: Workload (Tasks per Member)
  const workloadData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach(task => {
      const assignee = task.assignee?.name || 'Unassigned';
      counts[assignee] = (counts[assignee] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [tasks]);

  // Chart Data: Cost by Project
  const costByProjectData = useMemo(() => {
    return projects.map(p => ({
      name: p.name,
      value: p.totalCost
    }));
  }, [projects]);

  // Chart Data: Cost by Person
  const costByPersonData = useMemo(() => {
    const costs: Record<string, number> = {};
    items.forEach(item => {
      const assignee = item.assignee?.name || 'Unassigned';
      costs[assignee] = (costs[assignee] || 0) + (item.totalCost || 0);
    });
    return Object.entries(costs).map(([name, cost]) => ({ name, cost }));
  }, [items]);

  // Chart Data: Status Distribution
  const statusData = useMemo(() => {
    const statusCounts = {
      'To Do': 0,
      'In Progress': 0,
      'Review': 0,
      'Done': 0
    };
    tasks.forEach(task => {
      if (task.status in statusCounts) {
        statusCounts[task.status as keyof typeof statusCounts]++;
      }
    });
    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  const STATUS_COLORS = {
    'To Do': '#94a3b8',      // slate-400
    'In Progress': '#3b82f6', // blue-500
    'Review': '#f59e0b',     // amber-500
    'Done': '#10b981'        // emerald-500
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: language === 'vi' ? 'VND' : 'USD'
    }).format(value);
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full pb-10">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={t('active_projects')} value={projects.filter(p => p.status !== 'Done').length} change="+1" trend="up" icon={Briefcase} />
        <StatCard title={t('tasks_completed')} value={tasksCompleted} change={`+${tasksCompleted}`} trend="up" icon={CheckCircle2} />
        <StatCard title={t('total_cost')} value={formatCurrency(totalCost)} trend="down" icon={DollarSign} />
        <StatCard title={t('pending_issues')} value={items.filter(i => i.priority === 'Critical' || i.issues).length} trend="down" icon={AlertCircle} />
      </div>

      {/* Dashboard Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {userRole === 'employee' && stats && (
          <MyStatsWidget stats={stats} onLogWork={() => setIsLogModalOpen(true)} />
        )}
        {userRole === 'manager' && (
          <TeamPerformanceWidget
            teamStatus={teamStatus}
            onViewDetails={() => {/* Navigate to timesheets */ }}
          />
        )}
      </div>

      {/* Analytics Section */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold">{t('analytics')}</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Distribution (Pie) */}
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <h3 className="text-lg font-bold mb-4">{t('task_progress')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('status_distribution')}</p>
            <div className="h-80 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS] || '#8884d8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <p className="text-3xl font-bold">{tasks.length}</p>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest leading-none mt-1">Total</p>
              </div>
            </div>
          </div>

          {/* Workload Chart */}
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <h3 className="text-lg font-bold mb-4">{t('workload_distribution')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('tasks_per_member')}</p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workloadData} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    cursor={{ fill: 'transparent' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cost by Project (Pie) */}
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
            <h3 className="text-lg font-bold mb-4">{t('cost_distribution')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('by_project')}</p>
            <div className="h-80 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costByProjectData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {costByProjectData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cost by Person (Bar) */}
          <div className="bg-card p-6 rounded-2xl border border-border shadow-sm lg:col-span-2">
            <h3 className="text-lg font-bold mb-4">{t('cost_overview')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('by_person')}</p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costByPersonData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '8px' }}
                  />
                  <Bar dataKey="cost" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <QuickLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        onSubmit={(data) => {
          addLogEntry(data);
          setIsLogModalOpen(false);
        }}
      />
    </div>
  );
};
