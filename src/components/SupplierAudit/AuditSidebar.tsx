'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Home, Users, Clipboard, FileText, Settings, Menu, X, ChevronRight,
    PlusCircle, Search, LogOut, ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';

type SidebarProps = {
    className?: string;
    isMobile?: boolean;
    userName?: string | null;
    userRole?: string | null;
    defaultCollapsed?: boolean;
}

const sidebarLinks = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: Home,
    },
    {
        title: 'Audits',
        href: '/supplier-audit',
        icon: Clipboard,
        active: true,
    },
    {
        title: 'Suppliers',
        href: '/supplier-audit/suppliers',
        icon: Users,
    },
    {
        title: 'Reports',
        href: '/supplier-audit/reports',
        icon: FileText,
    },
    {
        title: 'Settings',
        href: '/supplier-audit/settings',
        icon: Settings,
    },
];

export function AuditSidebar({ className, isMobile, userName, userRole, defaultCollapsed = false }: SidebarProps) {
    const router = useRouter();
    const pathname = usePathname() ?? '';
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    // Toggle sidebar collapse state
    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    const sidebarContent = (
        <div className={cn('flex h-full flex-col', className)}>
            <div className="flex h-14 items-center border-b px-4 justify-between">
                {!isCollapsed ? (
                    <Link href="/dashboard" className="flex items-center gap-2">

                        <img
                            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-XUWqp10SrqLFPpCq4p2mXus0hcvi8O.png"
                            alt="Tea Tang Logo"
                            className="h-6 w-6 object-contain"
                        />

                        <span className="text-lg font-semibold">Tea Tang</span>
                    </Link>
                ) : (
                    <div className="flex justify-center w-full">

                        <img
                            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-XUWqp10SrqLFPpCq4p2mXus0hcvi8O.png"
                            alt="Tea Tang Logo"
                            className="h-6 w-6 object-contain"
                        />

                    </div>
                )}
                {!isMobile && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleSidebar}
                        className="h-8 w-8"
                    >
                        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                    </Button>
                )}
            </div>

            <div className="flex-1">
                {!isCollapsed && (
                    <div className="p-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input placeholder="Search..." className="pl-9 h-9" />
                        </div>
                    </div>
                )}

                <ScrollArea className="h-[calc(100vh-12rem)]">
                    <div className={cn("py-2", isCollapsed ? "px-2" : "px-3")}>
                        <div className="space-y-1">
                            {sidebarLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={cn(
                                        "flex items-center rounded-md transition-colors",
                                        isCollapsed ? "justify-center p-2" : "gap-3 px-3 py-2",
                                        "text-sm font-medium",
                                        pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/dashboard')
                                            ? "bg-[#875A7B]/10 text-[#875A7B]"
                                            : "hover:bg-muted/60 text-muted-foreground hover:text-foreground"
                                    )}
                                    title={isCollapsed ? link.title : undefined}
                                >
                                    <link.icon className="h-4 w-4" />
                                    {!isCollapsed && <span>{link.title}</span>}
                                </Link>
                            ))}
                        </div>

                        {!isCollapsed && <Separator className="my-4" />}

                        <div className="space-y-1 mt-4">
                            <Button
                                variant="outline"
                                className={cn(
                                    isCollapsed ? "justify-center p-2 w-full" : "justify-start gap-2 font-normal w-full",
                                )}
                                onClick={() => router.push('/supplier-audit/new')}
                                title={isCollapsed ? "New Audit" : undefined}
                            >
                                <PlusCircle className="h-4 w-4 text-[#875A7B]" />
                                {!isCollapsed && <span>New Audit</span>}
                            </Button>
                        </div>
                    </div>
                </ScrollArea>
            </div>

            <div className="border-t p-2">
                {isCollapsed ? (
                    <div className="flex justify-center">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src="" alt={userName || "User"} />
                            <AvatarFallback className="bg-[#875A7B]/10 text-[#875A7B] text-xs">
                                {userName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                            </AvatarFallback>
                        </Avatar>
                    </div>
                ) : (
                    <div className="flex items-center gap-3 px-2">
                        <Avatar>
                            <AvatarImage src="" alt={userName || "User"} />
                            <AvatarFallback className="bg-[#875A7B]/10 text-[#875A7B]">
                                {userName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium leading-none truncate">{userName || "User"}</p>
                            <p className="text-xs text-muted-foreground capitalize">{userRole || "User"}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <LogOut className="h-4 w-4" />
                            <span className="sr-only">Log out</span>
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );

    if (isMobile) {
        return (
            <div className="flex items-center">
                <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon" className="md:hidden fixed top-4 left-4 z-10 rounded-full shadow-md bg-background">
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">Toggle Menu</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-[280px] max-w-[80vw]">
                        {sidebarContent}
                    </SheetContent>
                </Sheet>

                {/* Add some spacing for the menu button */}
                <div className="h-16 md:hidden" />
            </div>
        );
    }

    return (
        <aside className={cn(
            'border-r hidden md:block transition-all duration-300 ease-in-out',
            isCollapsed ? 'w-[60px]' : 'w-[240px]',
            className
        )}>
            {sidebarContent}
        </aside>
    );
}
