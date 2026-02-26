import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';

export function LanguageSwitcher() {
    const { language, setLanguage } = useLanguage();

    return (
        <div className="flex items-center space-x-1 border border-border rounded-lg p-1">
            <Button
                variant="ghost"
                size="sm"
                className={cn(
                    "h-7 px-2 text-xs font-medium",
                    language === 'en' ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => setLanguage('en')}
            >
                EN
            </Button>
            <Button
                variant="ghost"
                size="sm"
                className={cn(
                    "h-7 px-2 text-xs font-medium",
                    language === 'vi' ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => setLanguage('vi')}
            >
                VI
            </Button>
        </div>
    );
}
