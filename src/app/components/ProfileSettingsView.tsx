import React, { useState } from 'react';
import { User, Settings, Lock, Bell, Palette, Shield, Camera, Save, Check, Eye, EyeOff } from 'lucide-react';
import { cn } from './ui/utils';
import { useAuth } from '../../service/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';

// ── Tab types ─────────────────────────────────────────────────────────────────
type SettingsTab = 'profile' | 'security' | 'notifications' | 'appearance';

const TABS: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
];

// ── Role display helper ────────────────────────────────────────────────────────
const formatRole = (role?: string) => {
    if (!role) return 'Guest';
    return role.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
};

const getRoleBadgeStyle = (role?: string) => {
    const r = role?.toUpperCase();
    if (r === 'CEO') return 'bg-purple-100 text-purple-700 border-purple-200';
    if (r === 'BU_HEAD') return 'bg-blue-100 text-blue-700 border-blue-200';
    if (r === 'ADMIN') return 'bg-red-100 text-red-700 border-red-200';
    return 'bg-green-100 text-green-700 border-green-200';
};

const getInitials = (name?: string) =>
    (name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

// ── Reusable input ─────────────────────────────────────────────────────────────
const FormField = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
    <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">{label}</label>
        {children}
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
);

const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input
        className={cn(
            'w-full px-3 py-2 text-sm rounded-lg border border-border bg-background',
            'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary',
            'disabled:opacity-50 disabled:cursor-not-allowed transition-all',
            className
        )}
        {...props}
    />
);

const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
        <span className="text-sm text-foreground">{label}</span>
        <button
            onClick={() => onChange(!checked)}
            className={cn(
                'relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none',
                checked ? 'bg-primary' : 'bg-muted'
            )}
        >
            <span className={cn(
                'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform',
                checked ? 'translate-x-4' : 'translate-x-0.5'
            )} />
        </button>
    </div>
);

// ── Save Toast ─────────────────────────────────────────────────────────────────
const SaveToast = ({ visible }: { visible: boolean }) => (
    <div className={cn(
        'fixed bottom-6 right-6 flex items-center gap-2 bg-foreground text-background',
        'px-4 py-2.5 rounded-xl shadow-xl text-sm font-medium transition-all duration-300',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
    )}>
        <Check className="w-4 h-4 text-green-400" />
        Changes saved successfully
    </div>
);

// ── PROFILE TAB ───────────────────────────────────────────────────────────────
const ProfileTab = ({ user }: { user: ReturnType<typeof useAuth>['user'] }) => {
    const [form, setForm] = useState({
        full_name: user?.full_name || '',
        email: user?.email || '',
        department: user?.department || '',
        phone: '',
        bio: '',
    });
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        // In real implementation: call authService.updateProfile(form)
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
    };

    return (
        <div className="space-y-6">
            {/* Avatar Section */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                        <div className="relative shrink-0">
                            <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
                                <AvatarImage src="" alt={user?.full_name} />
                                <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                                    {getInitials(user?.full_name)}
                                </AvatarFallback>
                            </Avatar>
                            <button className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:opacity-90 transition">
                                <Camera className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="flex-1 text-center sm:text-left space-y-1.5">
                            <h3 className="text-xl font-bold">{user?.full_name || 'Your Name'}</h3>
                            <p className="text-sm text-muted-foreground">{user?.email}</p>
                            <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-2">
                                <span className={cn(
                                    'text-xs font-semibold px-2.5 py-1 rounded-full border',
                                    getRoleBadgeStyle(user?.role)
                                )}>
                                    {formatRole(user?.role)}
                                </span>
                                {user?.department && (
                                    <span className="text-xs font-medium px-2.5 py-1 rounded-full border border-border bg-muted text-muted-foreground">
                                        {user.department}
                                    </span>
                                )}
                                <span className={cn(
                                    'text-xs font-medium px-2.5 py-1 rounded-full border',
                                    user?.is_active
                                        ? 'bg-green-50 text-green-700 border-green-200'
                                        : 'bg-red-50 text-red-600 border-red-200'
                                )}>
                                    {user?.is_active ? '● Active' : '○ Inactive'}
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Click the camera icon to upload a new photo
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Personal Info */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Personal Information</CardTitle>
                    <CardDescription>Update your name, contact info and bio</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="Full Name">
                            <Input
                                value={form.full_name}
                                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                                placeholder="Your full name"
                            />
                        </FormField>
                        <FormField label="Email Address">
                            <Input
                                type="email"
                                value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                placeholder="you@company.com"
                            />
                        </FormField>
                        <FormField label="Department">
                            <Input
                                value={form.department}
                                onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                                placeholder="e.g. Engineering"
                            />
                        </FormField>
                        <FormField label="Phone" hint="Optional — for urgent notifications">
                            <Input
                                type="tel"
                                value={form.phone}
                                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                                placeholder="+84 xxx xxx xxx"
                            />
                        </FormField>
                    </div>
                    <FormField label="Bio" hint="A brief summary about you (max 200 chars)">
                        <textarea
                            value={form.bio}
                            onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                            maxLength={200}
                            rows={3}
                            placeholder="Tell your team a bit about yourself..."
                            className={cn(
                                'w-full px-3 py-2 text-sm rounded-lg border border-border bg-background resize-none',
                                'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all'
                            )}
                        />
                        <p className="text-xs text-muted-foreground text-right">{form.bio.length}/200</p>
                    </FormField>
                    <div className="flex justify-end pt-2">
                        <Button onClick={handleSave} className="gap-2">
                            <Save className="w-4 h-4" />
                            Save Changes
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <SaveToast visible={saved} />
        </div>
    );
};

// ── SECURITY TAB ──────────────────────────────────────────────────────────────
const SecurityTab = () => {
    const [passwords, setPasswords] = useState({ current: '', newPw: '', confirm: '' });
    const [show, setShow] = useState({ current: false, newPw: false, confirm: false });
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');

    const handleChange = () => {
        setError('');
        if (passwords.newPw !== passwords.confirm) {
            setError('New passwords do not match');
            return;
        }
        if (passwords.newPw.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }
        // In real implementation: call authService.changePassword(...)
        setSaved(true);
        setPasswords({ current: '', newPw: '', confirm: '' });
        setTimeout(() => setSaved(false), 2500);
    };

    const PasswordField = (
        { label, field }: { label: string; field: 'current' | 'newPw' | 'confirm' }
    ) => (
        <FormField label={label}>
            <div className="relative">
                <Input
                    type={show[field] ? 'text' : 'password'}
                    value={passwords[field]}
                    onChange={e => setPasswords(p => ({ ...p, [field]: e.target.value }))}
                    placeholder="••••••••"
                    className="pr-10"
                />
                <button
                    type="button"
                    onClick={() => setShow(s => ({ ...s, [field]: !s[field] }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                    {show[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
            </div>
        </FormField>
    );

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Change Password</CardTitle>
                    <CardDescription>Ensure your account uses a strong, unique password</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 max-w-md">
                    <PasswordField label="Current Password" field="current" />
                    <PasswordField label="New Password" field="newPw" />
                    <PasswordField label="Confirm New Password" field="confirm" />
                    {error && (
                        <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{error}</p>
                    )}
                    <div className="flex justify-end pt-1">
                        <Button onClick={handleChange} className="gap-2">
                            <Shield className="w-4 h-4" />
                            Update Password
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Active Sessions</CardTitle>
                    <CardDescription>Manage where you're currently signed in</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {[
                            { device: 'Chrome on Windows', location: 'Hanoi, Vietnam', current: true },
                            { device: 'Safari on macOS', location: 'Ho Chi Minh City', current: false },
                        ].map((session, i) => (
                            <div key={i} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                                <div>
                                    <p className="text-sm font-medium flex items-center gap-2">
                                        {session.device}
                                        {session.current && (
                                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full">
                                                Current
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{session.location}</p>
                                </div>
                                {!session.current && (
                                    <button className="text-xs text-destructive hover:underline">Revoke</button>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <SaveToast visible={saved} />
        </div>
    );
};

// ── NOTIFICATIONS TAB ─────────────────────────────────────────────────────────
const NotificationsTab = () => {
    const [prefs, setPrefs] = useState({
        task_assigned: true,
        task_due: true,
        task_comment: false,
        project_update: true,
        work_approved: true,
        work_rejected: true,
        team_mention: true,
        weekly_digest: false,
    });

    const toggle = (key: keyof typeof prefs) => setPrefs(p => ({ ...p, [key]: !p[key] }));

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Task Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                    <Toggle checked={prefs.task_assigned} onChange={() => toggle('task_assigned')} label="Task assigned to me" />
                    <Toggle checked={prefs.task_due} onChange={() => toggle('task_due')} label="Task deadline approaching" />
                    <Toggle checked={prefs.task_comment} onChange={() => toggle('task_comment')} label="Comments on my tasks" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Project & Worklog Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                    <Toggle checked={prefs.project_update} onChange={() => toggle('project_update')} label="Project status updates" />
                    <Toggle checked={prefs.work_approved} onChange={() => toggle('work_approved')} label="Worklog approved" />
                    <Toggle checked={prefs.work_rejected} onChange={() => toggle('work_rejected')} label="Worklog rejected" />
                    <Toggle checked={prefs.team_mention} onChange={() => toggle('team_mention')} label="Team mentions (@me)" />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Email Digest</CardTitle>
                </CardHeader>
                <CardContent>
                    <Toggle checked={prefs.weekly_digest} onChange={() => toggle('weekly_digest')} label="Weekly activity summary via email" />
                </CardContent>
            </Card>
        </div>
    );
};

// ── APPEARANCE TAB ────────────────────────────────────────────────────────────
const AppearanceTab = () => {
    const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
    const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');

    const ThemeCard = ({ id, label, desc }: { id: typeof theme; label: string; desc: string }) => (
        <button
            onClick={() => setTheme(id)}
            className={cn(
                'flex-1 p-4 rounded-xl border-2 text-left transition-all',
                theme === id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-border/80 hover:bg-accent/50'
            )}
        >
            <div className="font-semibold text-sm mb-1">{label}</div>
            <div className="text-xs text-muted-foreground">{desc}</div>
        </button>
    );

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Color Theme</CardTitle>
                    <CardDescription>Select how BlueBolt looks on your device</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-3">
                        <ThemeCard id="light" label="☀️ Light" desc="Clean white background" />
                        <ThemeCard id="dark" label="🌙 Dark" desc="Easy on the eyes at night" />
                        <ThemeCard id="system" label="💻 System" desc="Follows your OS setting" />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Layout Density</CardTitle>
                    <CardDescription>Adjust how much information is shown at once</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-3">
                        {(['comfortable', 'compact'] as const).map(d => (
                            <button
                                key={d}
                                onClick={() => setDensity(d)}
                                className={cn(
                                    'flex-1 p-4 rounded-xl border-2 text-left transition-all capitalize',
                                    density === d
                                        ? 'border-primary bg-primary/5'
                                        : 'border-border hover:border-border/80 hover:bg-accent/50'
                                )}
                            >
                                <div className="font-semibold text-sm mb-1">{d}</div>
                                <div className="text-xs text-muted-foreground">
                                    {d === 'comfortable' ? 'More spacing, easier to read' : 'More rows visible at once'}
                                </div>
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Language</CardTitle>
                </CardHeader>
                <CardContent>
                    <select className={cn(
                        'w-48 px-3 py-2 text-sm rounded-lg border border-border bg-background',
                        'focus:outline-none focus:ring-2 focus:ring-primary/30'
                    )}>
                        <option value="en">🇺🇸 English</option>
                        <option value="vi">🇻🇳 Tiếng Việt</option>
                    </select>
                </CardContent>
            </Card>
        </div>
    );
};

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export function ProfileSettingsView() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

    return (
        <div className="flex flex-col md:flex-row h-full overflow-hidden">
            {/* ── Mobile: horizontal tab bar ── */}
            <div className="md:hidden flex overflow-x-auto border-b border-border bg-sidebar/20 shrink-0 px-2">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            'flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-medium border-b-2 transition-all shrink-0',
                            activeTab === tab.id
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        )}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ── Desktop: left sidebar nav ── */}
            <aside className="hidden md:flex w-56 shrink-0 border-r border-border bg-sidebar/40 p-4 flex-col gap-1">
                <div className="px-3 pb-2 pt-1">
                    <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Account</h2>
                </div>
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                            activeTab === tab.id
                                ? 'bg-primary/10 text-primary'
                                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                        )}
                    >
                        <tab.icon className="w-4 h-4 shrink-0" />
                        {tab.label}
                    </button>
                ))}
            </aside>

            {/* ── Main content ── */}
            <main className="flex-1 overflow-y-auto">
                <div className="max-w-3xl mx-auto p-4 md:p-8">
                    {/* Header */}
                    <div className="mb-6 md:mb-8">
                        <h1 className="text-xl md:text-2xl font-bold">
                            {TABS.find(t => t.id === activeTab)?.label}
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            {activeTab === 'profile' && 'Manage your profile information and preferences'}
                            {activeTab === 'security' && 'Keep your account secure with strong credentials'}
                            {activeTab === 'notifications' && 'Control what updates you receive and how'}
                            {activeTab === 'appearance' && 'Customize the look and feel of the app'}
                        </p>
                    </div>

                    {/* Tab content */}
                    {activeTab === 'profile' && <ProfileTab user={user} />}
                    {activeTab === 'security' && <SecurityTab />}
                    {activeTab === 'notifications' && <NotificationsTab />}
                    {activeTab === 'appearance' && <AppearanceTab />}
                </div>
            </main>
        </div>
    );
}
