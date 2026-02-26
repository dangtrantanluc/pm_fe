import React from 'react';
import { Bell, HelpCircle, ChevronRight, Menu, LogOut, User as UserIcon, Settings } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { LanguageSwitcher } from './ui/LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../../service/useAuth';
import { SearchBar } from './SearchBar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

interface NavbarProps {
  title: string;
  breadcrumbs?: string[];
  onNavigate?: (tab: string) => void;
  onToggleSidebar?: () => void;
}

export const Navbar = ({ title, breadcrumbs = [], onNavigate, onToggleSidebar }: NavbarProps) => {
  const { t } = useLanguage();
  const { user, logout } = useAuth();

  // Helper to format role name
  const formatRole = (role?: string) => {
    if (!role) return '';
    return role.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' ');
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <header className="h-16 bg-background border-b border-border flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center space-x-4">
        <button
          className="lg:hidden text-muted-foreground hover:text-foreground transition-colors"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex items-center text-sm font-medium">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb} className="hidden sm:flex items-center">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                {crumb}
              </span>
              <ChevronRight className="w-4 h-4 mx-2 text-muted-foreground/50" />
            </div>
          ))}
          <span className="text-foreground font-semibold">{title}</span>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="relative hidden md:block w-64">
          <SearchBar className="w-full" />
        </div>

        <div className="flex items-center space-x-4">
          <LanguageSwitcher />
          <button className="text-muted-foreground hover:text-foreground relative">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full border-2 border-background"></span>
          </button>
          <button className="text-muted-foreground hover:text-foreground">
            <HelpCircle className="w-5 h-5" />
          </button>

          <div className="flex items-center pl-2 border-l border-border">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center space-x-3 outline-none cursor-pointer">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold leading-none">{user?.full_name || 'User'}</p>
                  <p className="text-xs text-muted-foreground">{formatRole(user?.roles?.[0]) || 'Guest'}</p>
                </div>
                <Avatar className="h-9 w-9 border border-border">
                  <AvatarImage src="" alt={user?.full_name} />
                  <AvatarFallback>{getInitials(user?.full_name)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate?.('profile')} className="cursor-pointer">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate?.('settings')} className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};
