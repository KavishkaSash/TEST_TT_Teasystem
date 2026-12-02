'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AuditSidebar } from '@/components/SupplierAudit/AuditSidebar';
import { MainHeader } from '@/components/SupplierAudit/MainHeader';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type SupplierAuditLayoutProps = {
    children: React.ReactNode;
    userName?: string | null;
    userRole?: string | null;
};

export function SupplierAuditLayout({
    children,
    userName = "User",
    userRole = "User",
}: SupplierAuditLayoutProps) {
    const router = useRouter();
    const pathname = usePathname() ?? '';

    // Determine if we're on the main audits list page
    const isMainPage = pathname === '/supplier-audit';
    // Determine if we're on the new audit page
    const isNewPage = pathname === '/supplier-audit/new';
    // Determine appropriate title based on the current path
    const getTitle = () => {
        if (isMainPage) return 'Supplier Audit';
        if (isNewPage) return 'Create New Audit';
        if (pathname.includes('/edit')) return 'Edit Audit';
        if (pathname.includes('/view')) return 'View Audit Details';
        if (pathname.includes('/reports')) return 'Audit Reports';
        return 'Supplier Audit';
    };

    // Determine appropriate description based on the current path
    const getDescription = () => {
        if (isMainPage) return 'Monitor and manage all supplier audits';
        if (isNewPage) return 'Create a new supplier audit record';
        if (pathname.includes('/edit')) return 'Edit existing audit details';
        if (pathname.includes('/view')) return 'View detailed audit information';
        if (pathname.includes('/reports')) return 'Generate and export audit reports';
        return '';
    };

    return (
        <div className="flex h-screen overflow-hidden bg-muted/10">
            {/* Sidebar */}
            <AuditSidebar isMobile userName={userName} userRole={userRole} />

            {/* Main content */}
            <div className="flex-1 overflow-auto">
                <div className="flex flex-col h-full">
                    <div className="border-b">
                        <MainHeader
                            title={getTitle()}
                            description={getDescription()}
                            actions={
                                isMainPage ? (
                                    <Button
                                        onClick={() => router.push('/supplier-audit/new')}
                                        className="bg-[#875A7B] hover:bg-[#764e6a] w-full sm:w-auto"
                                    >
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        New Audit
                                    </Button>
                                ) : null
                            }
                            className="container py-6"
                        />
                    </div>

                    <main className={cn(
                        "flex-1",
                        isNewPage || pathname.includes('/edit') ? "p-0" : "container py-6"
                    )}>
                        {children}
                    </main>
                </div>
            </div>

            {/* Fixed action button on mobile */}
            {isMainPage && (
                <div className="fixed bottom-6 right-6 z-10 md:hidden">
                    <Button
                        onClick={() => router.push('/supplier-audit/new')}
                        size="lg"
                        className="h-14 w-14 rounded-full bg-[#875A7B] hover:bg-[#764e6a] shadow-lg"
                    >
                        <PlusCircle className="h-6 w-6" />
                        <span className="sr-only">New Audit</span>
                    </Button>
                </div>
            )}
        </div>
    );
}
