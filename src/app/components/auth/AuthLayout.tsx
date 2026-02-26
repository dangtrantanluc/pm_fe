import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../ui/utils';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    description: string;
    image?: string;
}

export function AuthLayout({ children, title, description, image }: AuthLayoutProps) {
    return (
        <div className="min-h-screen w-full flex bg-background">
            {/* Left Side - Visual */}
            <div className="hidden lg:flex w-1/2 bg-muted relative overflow-hidden items-center justify-center">
                <div className="absolute inset-0 bg-primary/10" />
                {image ? (
                    <img
                        src={image}
                        alt="Authentication Visual"
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="relative z-10 p-12 text-foreground">
                        <div className="mb-8">
                            <h1 className="text-4xl font-bold tracking-tight mb-4">Project Management</h1>
                            <p className="text-lg text-muted-foreground">Streamline your workflow and boost productivity with our all-in-one solution.</p>
                        </div>
                        {/* Decorative elements */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-3xl -z-10" />
                    </div>
                )}
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-background relative">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md space-y-8"
                >
                    <div className="flex flex-col space-y-2 text-center">
                        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </motion.div>
            </div>
        </div>
    );
}
