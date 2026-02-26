import React, { useState } from 'react';
import { Assignee } from '../types';
import { cn } from './ui/utils';
import { Check, ChevronsUpDown, User } from 'lucide-react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "./ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "./ui/command";

interface AssigneeSelectorProps {
    value: Assignee | null;
    onChange: (assignee: Assignee | null) => void;
    assignees?: Assignee[];
}

export function AssigneeSelector({ value, onChange, assignees = [] }: AssigneeSelectorProps) {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    aria-expanded={open}
                    className="flex items-center gap-2 px-2 py-1 rounded hover:bg-accent/50 transition-colors w-full"
                >
                    {value ? (
                        <>
                            <div className="w-6 h-6 rounded-full border-2 border-background overflow-hidden bg-accent flex-shrink-0">
                                {value.avatar ? (
                                    <img src={value.avatar} alt={value.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-primary/10">
                                        <User className="w-3 h-3 text-primary" />
                                    </div>
                                )}
                            </div>
                            <span className="text-sm font-medium truncate flex-1 text-left">{value.name}</span>
                        </>
                    ) : (
                        <>
                            <div className="w-6 h-6 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center flex-shrink-0">
                                <User className="w-3 h-3 text-muted-foreground" />
                            </div>
                            <span className="text-sm text-muted-foreground truncate flex-1 text-left">Unassigned</span>
                        </>
                    )}
                    <ChevronsUpDown className="w-3 h-3 text-muted-foreground opacity-50 flex-shrink-0" />
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0" align="start">
                <Command>
                    <CommandInput placeholder="Search assignee..." />
                    <CommandList>
                        <CommandEmpty>No assignee found.</CommandEmpty>
                        <CommandGroup>
                            <CommandItem
                                onSelect={() => {
                                    onChange(null);
                                    setOpen(false);
                                }}
                                className="gap-2"
                            >
                                <div className="w-6 h-6 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center">
                                    <User className="w-3 h-3 text-muted-foreground" />
                                </div>
                                <span>Unassigned</span>
                                {!value && <Check className="ml-auto w-4 h-4" />}
                            </CommandItem>
                            {assignees.map((assignee) => (
                                <CommandItem
                                    key={assignee.id}
                                    onSelect={() => {
                                        onChange(assignee);
                                        setOpen(false);
                                    }}
                                    className="gap-2"
                                >
                                    <div className="w-6 h-6 rounded-full border-2 border-background overflow-hidden bg-accent">
                                        {assignee.avatar ? (
                                            <img src={assignee.avatar} alt={assignee.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-primary/10">
                                                <User className="w-3 h-3 text-primary" />
                                            </div>
                                        )}
                                    </div>
                                    <span>{assignee.name}</span>
                                    {value?.id === assignee.id && <Check className="ml-auto w-4 h-4" />}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
