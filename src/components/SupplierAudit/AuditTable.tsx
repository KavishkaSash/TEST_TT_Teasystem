'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Edit, Eye } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Audit } from '@/app/lib/audit';

export function AuditTable({ rows }: { rows: Audit[] }) {
    const router = useRouter();

    return (
        <div className="overflow-hidden rounded-md border">
            <div className="max-h-[60vh] overflow-auto">
                <Table>
                    <TableHeader className="sticky top-0 z-10 bg-muted/50 backdrop-blur supports-[backdrop-filter]:bg-muted/30">
                        <TableRow>
                            <TableHead className="w-[160px]">Reference Number</TableHead>
                            <TableHead>Supplier name</TableHead>
                            <TableHead className="w-[160px]">Created Date</TableHead>
                            <TableHead className="w-[180px]">Created person</TableHead>
                            <TableHead className="w-[120px] text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No audits found
                                </TableCell>
                            </TableRow>
                        ) : (
                            rows.map((r) => (
                                <TableRow
                                    key={r.id}
                                    className="transition-colors hover:bg-muted/40"
                                >
                                    <TableCell className="font-medium">
                                        {r.reference}
                                    </TableCell>
                                    <TableCell className="truncate">{r.supplierName}</TableCell>
                                    <TableCell>{format(new Date(r.createdAt), 'dd/MM/yyyy')}</TableCell>
                                    <TableCell className="truncate">{r.createdBy}</TableCell>
                                    <TableCell className="text-right">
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
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
