import React, { useState, useRef, useEffect } from 'react';
import { cn } from './ui/utils';

interface EditableCellProps {
    value: string | number;
    onSave: (value: string | number) => void;
    type?: 'text' | 'number' | 'date' | 'datetime-local';
    className?: string;
    multiline?: boolean;
}

export function EditableCell({ value, onSave, type = 'text', className, multiline = false }: EditableCellProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(value);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            if (inputRef.current instanceof HTMLInputElement || inputRef.current instanceof HTMLTextAreaElement) {
                // select() works on both
                (inputRef.current as any).select();
            }
        }
    }, [isEditing]);

    const handleSave = () => {
        if (editValue !== value) {
            onSave(editValue);
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); // Prevent default enter behavior in textarea to avoid new line if needed, or handle save
            handleSave();
        } else if (e.key === 'Escape') {
            setEditValue(value);
            setIsEditing(false);
        }
    };

    const displayValue = type === 'number' && typeof value === 'number'
        ? `$${value.toLocaleString()}`
        : (type === 'date' || type === 'datetime-local') && value
            ? new Date(value as string).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
            : value || '—';

    if (isEditing) {
        if (multiline) {
            return (
                <textarea
                    ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleKeyDown}
                    className={cn(
                        "w-full px-2 py-1 text-sm border-2 border-primary rounded focus:outline-none bg-background min-h-[80px] resize-y",
                        className
                    )}
                />
            );
        }
        return (
            <input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                type={type}
                value={editValue}
                onChange={(e) => setEditValue(type === 'number' ? Number(e.target.value) : e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className={cn(
                    "w-full px-2 py-1 text-sm border-2 border-primary rounded focus:outline-none bg-background",
                    className
                )}
            />
        );
    }

    return (
        <div
            onClick={() => setIsEditing(true)}
            title={(!isEditing && value && !multiline) ? String(value) : undefined}
            className={cn(
                "cursor-pointer px-2 py-1.5 rounded-md hover:bg-accent/50 transition-colors flex items-center w-full group border border-transparent hover:border-border/30",
                multiline ? "items-start min-h-[3.5rem] h-auto whitespace-pre-wrap" : "min-h-[36px] whitespace-nowrap overflow-hidden",
                className
            )}
        >
            <span className={cn(
                "text-sm w-full block",
                !multiline && "truncate",
                !value && "text-muted-foreground/30 italic font-light"
            )}>
                {displayValue}
            </span>
        </div>
    );
}
