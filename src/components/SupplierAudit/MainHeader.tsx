'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { PlusCircle, Search, Filter } from 'lucide-react';

type MainHeaderProps = {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    className?: string;
};

export function MainHeader({
    title,
    description,
    actions,
    className
}: MainHeaderProps) {
    return (
        <div className={cn("flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4", className)}>
            <div className="flex items-center space-x-4">
                <div className="rounded-full bg-[#875A7B] p-2">
                    <img
                        src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-XUWqp10SrqLFPpCq4p2mXus0hcvi8O.png"
                        alt="Tea Tang Logo"
                        className="h-8 w-8 object-contain"
                    />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">{title}</h1>
                    {description && (
                        <p className="text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
            </div>

            {actions && (
                <div className="w-full sm:w-auto">
                    {actions}
                </div>
            )}
        </div>
    );
}