'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { Edit, Eye, Calendar, User, Hash, Factory, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Audit } from '@/app/lib/audit';

export function AuditCards({ rows }: { rows: Audit[] }) {
    const router = useRouter();

    if (rows.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <div className="rounded-full bg-muted p-3 mb-4">
                    <Factory className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No audits found</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                    No supplier audits match your current filters. Try adjusting your search or create a new audit.
                </p>
                <Button
                    className="mt-6"
                    onClick={() => router.push('/supplier-audit/new')}
                >
                    Create New Audit
                </Button>
            </div>
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rows.map((audit) => (
                <Card
                    key={audit.id}
                    className="overflow-hidden transition-all hover:shadow-md cursor-pointer"
                    onClick={() => router.push(`/supplier-audit/${audit.id}`)}
                >
                    <CardContent className="p-0">
                        <div className="bg-[#875A7B] p-3 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Hash className="h-4 w-4" />
                                    <span className="font-medium">{audit.reference}</span>
                                </div>
                                <Badge variant="secondary" className="bg-white/20 hover:bg-white/30">
                                    {/* Sample status badge - would be based on actual status in a real app */}
                                    {new Date(audit.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                                        ? 'Recent'
                                        : 'Standard'}
                                </Badge>
                            </div>
                        </div>

                        <div className="p-4 space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="rounded-full bg-muted p-2 mt-0.5">
                                    <Factory className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{audit.supplierName}</h3>
                                    <p className="text-sm text-muted-foreground">Supplier</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <div className="text-sm">{format(new Date(audit.createdAt), 'dd MMM yyyy')}</div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-muted-foreground" />
                                    <div className="text-sm truncate">{audit.createdBy}</div>
                                </div>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="flex justify-between p-3 border-t bg-muted/30">
                        <div className="flex gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/supplier-audit/${audit.id}`);
                                }}
                            >
                                <Edit className="h-3.5 w-3.5 mr-1" />
                                Edit
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/supplier-audit/${audit.id}/view`);
                                }}
                            >
                                <Eye className="h-3.5 w-3.5 mr-1" />
                                View
                            </Button>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}

export function AuditTable({ rows }: { rows: Audit[] }) {
    const router = useRouter();

    // This is a smaller screen fallback to be shown on larger screens
    // The component will be hidden on mobile screens where the cards will be shown instead

    return (
        <div className="overflow-hidden rounded-md border hidden md:block">
            <div className="max-h-[60vh] overflow-auto">
                <table className="w-full">
                    <thead className="sticky top-0 z-10 bg-muted/50 backdrop-blur supports-[backdrop-filter]:bg-muted/30">
                        <tr>
                            <th className="h-12 px-4 text-left align-middle font-medium w-[160px]">Reference Number</th>
                            <th className="h-12 px-4 text-left align-middle font-medium">Supplier name</th>
                            <th className="h-12 px-4 text-left align-middle font-medium w-[160px]">Created Date</th>
                            <th className="h-12 px-4 text-left align-middle font-medium w-[180px]">Created person</th>
                            <th className="h-12 px-4 text-right align-middle font-medium w-[120px]">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No audits found
                                </td>
                            </tr>
                        ) : (
                            rows.map((r) => (
                                <tr
                                    key={r.id}
                                    className="border-b transition-colors hover:bg-muted/40"
                                >
                                    <td className="p-4 align-middle font-medium">
                                        {r.reference}
                                    </td>
                                    <td className="p-4 align-middle truncate">{r.supplierName}</td>
                                    <td className="p-4 align-middle">{format(new Date(r.createdAt), 'dd/MM/yyyy')}</td>
                                    <td className="p-4 align-middle truncate">{r.createdBy}</td>
                                    <td className="p-4 align-middle text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => router.push(`/supplier-audit/${r.id}`)}
                                            >
                                                <Edit className="h-4 w-4" />
                                                <span className="sr-only">Edit</span>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => router.push(`/supplier-audit/${r.id}/view`)}
                                            >
                                                <Eye className="h-4 w-4" />
                                                <span className="sr-only">View</span>
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
