'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Filter, Search, FileSpreadsheet, Calendar as CalendarIcon, RefreshCw, LayoutGrid, LayoutList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { AuditTable } from '@/components/SupplierAudit/AuditTable';
import { AuditCards } from '@/components/SupplierAudit/AuditCards';
import { SupplierAuditLayout } from '@/components/SupplierAudit/SupplierAuditLayout';
import { Audit } from '@/app/lib/audit';
import { mockAudits } from '@/app/lib/mock/audit.data';

type DateRange = { from?: Date; to?: Date };

export default function AuditsPage() {
    const router = useRouter();

    // --- data (replace mockAudits with fetched data later) ---
    const [audits] = useState<Audit[]>(mockAudits);
    const [loading, setLoading] = useState(false);

    // --- filters and view preferences ---
    const [q, setQ] = useState('');                  // supplier / reference
    const [range, setRange] = useState<DateRange>({});
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'recent', 'completed', 'pending'
    const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

    const filtered = useMemo(() => {
        let rows = audits;

        // Apply tab filtering
        if (activeTab === 'recent') {
            // Filter for audits created in the last 7 days
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            rows = rows.filter(r => new Date(r.createdAt) >= sevenDaysAgo);
        }

        // text search: supplier name OR reference no
        if (q.trim()) {
            const needle = q.trim().toLowerCase();
            rows = rows.filter(
                (r) =>
                    r.supplierName.toLowerCase().includes(needle) ||
                    r.reference.toLowerCase().includes(needle)
            );
        }

        // date range on createdAt
        if (range.from || range.to) {
            rows = rows.filter((r) => {
                const d = new Date(r.createdAt);
                const afterFrom = range.from ? d >= new Date(range.from.setHours(0, 0, 0, 0)) : true;
                const beforeTo = range.to ? d <= new Date(range.to.setHours(23, 59, 59, 999)) : true;
                return afterFrom && beforeTo;
            });
        }

        // sort newest first
        return rows.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    }, [audits, q, range, activeTab]);

    const refreshData = () => {
        setLoading(true);
        // In a real app, this would fetch fresh data from the API
        setTimeout(() => {
            setLoading(false);
        }, 800);
    };

    const clearDate = () => setRange({});
    const clearAll = () => {
        setQ('');
        setRange({});
    };

    return (
        <SupplierAuditLayout>
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <CardTitle>Supplier Audits</CardTitle>
                        <div className="flex items-center space-x-2">
                            <div className="bg-muted rounded-md p-1 flex">
                                <Button
                                    variant={viewMode === 'cards' ? 'default' : 'ghost'}
                                    size="sm"
                                    className="h-8 px-2"
                                    onClick={() => setViewMode('cards')}
                                >
                                    <LayoutGrid className="h-4 w-4" />
                                    <span className="sr-only md:not-sr-only md:ml-2">Cards</span>
                                </Button>
                                <Button
                                    variant={viewMode === 'table' ? 'default' : 'ghost'}
                                    size="sm"
                                    className="h-8 px-2"
                                    onClick={() => setViewMode('table')}
                                >
                                    <LayoutList className="h-4 w-4" />
                                    <span className="sr-only md:not-sr-only md:ml-2">Table</span>
                                </Button>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={refreshData}
                                disabled={loading}
                            >
                                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                                Refresh
                            </Button>
                        </div>
                    </div>
                    <CardDescription>
                        View and manage all supplier audit records
                    </CardDescription>
                </CardHeader>
                <CardContent className="pb-1">
                    {/* Tabs */}
                    <Tabs
                        defaultValue="all"
                        value={activeTab}
                        onValueChange={setActiveTab}
                        className="mb-6"
                    >
                        <TabsList className="grid grid-cols-4 w-full max-w-md">
                            <TabsTrigger value="all">All Audits</TabsTrigger>
                            <TabsTrigger value="recent">Recent</TabsTrigger>
                            <TabsTrigger value="completed">Completed</TabsTrigger>
                            <TabsTrigger value="pending">Pending</TabsTrigger>
                        </TabsList>
                    </Tabs>

                    {/* Filters - collapsible on mobile */}
                    <div className="mb-6">
                        <details className="md:hidden rounded-lg bg-muted/40 open:bg-muted/60 transition-all">
                            <summary className="flex cursor-pointer items-center justify-between px-4 py-3 select-none">
                                <span className="font-medium">Filters</span>
                                <Filter className="h-4 w-4" />
                            </summary>
                            <div className="p-4 pt-0 space-y-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        value={q}
                                        onChange={(e) => setQ(e.target.value)}
                                        placeholder="Search supplier or reference..."
                                        className="pl-9 w-full"
                                    />
                                </div>

                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" className="flex items-center gap-2 w-full justify-between">
                                            <div className="flex items-center">
                                                <CalendarIcon className="h-4 w-4 mr-2" />
                                                <span>Select dates</span>
                                            </div>
                                            {(range.from || range.to) && (
                                                <span className="truncate text-xs">
                                                    {range.from ? format(range.from, 'dd/MM') : '…'} —{' '}
                                                    {range.to ? format(range.to, 'dd/MM') : '…'}
                                                </span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="center">
                                        <Calendar
                                            mode="range"
                                            selected={range as any}
                                            onSelect={(v: any) => setRange(v ?? {})}
                                            numberOfMonths={1}
                                            initialFocus
                                        />
                                        <div className="flex items-center justify-between border-t p-2">
                                            <Button variant="ghost" size="sm" onClick={clearDate}>
                                                Clear
                                            </Button>
                                            <div className="text-xs text-muted-foreground px-2">
                                                <strong>Created Date</strong>
                                            </div>
                                        </div>
                                    </PopoverContent>
                                </Popover>

                                {(q || range.from || range.to) && (
                                    <Button variant="secondary" size="sm" onClick={clearAll} className="w-full">
                                        Clear All Filters
                                    </Button>
                                )}
                            </div>
                        </details>

                        {/* Desktop filters - always visible */}
                        <div className="hidden md:flex flex-wrap gap-3 items-center">
                            <div className="relative flex-1 min-w-[240px]">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Search supplier or reference..."
                                    className="pl-9"
                                />
                            </div>

                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" className="flex items-center gap-2">
                                        <CalendarIcon className="h-4 w-4" />
                                        {range.from || range.to ? (
                                            <span className="truncate">
                                                {range.from ? format(range.from, 'dd/MM/yyyy') : '…'} —{' '}
                                                {range.to ? format(range.to, 'dd/MM/yyyy') : '…'}
                                            </span>
                                        ) : (
                                            <span>Select dates</span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="end">
                                    <Calendar
                                        mode="range"
                                        selected={range as any}
                                        onSelect={(v: any) => setRange(v ?? {})}
                                        numberOfMonths={2}
                                        initialFocus
                                    />
                                    <div className="flex items-center justify-between border-t p-2">
                                        <Button variant="ghost" size="sm" onClick={clearDate}>
                                            Clear
                                        </Button>
                                        <div className="text-xs text-muted-foreground px-2">
                                            Filter by <strong>Created Date</strong>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>

                            {(q || range.from || range.to) && (
                                <Button variant="ghost" size="sm" onClick={clearAll} className="h-10">
                                    Clear Filters
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Active filters badges */}
                    {(q || range.from || range.to) && (
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                            {q && <Badge variant="secondary">Search: {q}</Badge>}
                            {(range.from || range.to) && (
                                <Badge variant="secondary">
                                    Date:{' '}
                                    {range.from ? format(range.from, 'dd/MM/yyyy') : '…'} –{' '}
                                    {range.to ? format(range.to, 'dd/MM/yyyy') : '…'}
                                </Badge>
                            )}
                        </div>
                    )}

                    {/* Display data in cards (mobile-first) or table based on viewMode */}
                    <div className="block md:hidden">
                        <AuditCards rows={filtered} />
                    </div>

                    <div className="hidden md:block">
                        {viewMode === 'cards' ? (
                            <AuditCards rows={filtered} />
                        ) : (
                            <AuditTable rows={filtered} />
                        )}
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row sm:justify-between gap-4 pt-6">
                    <div className="text-sm text-muted-foreground order-2 sm:order-1 text-center sm:text-left">
                        Showing <span className="font-medium">{filtered.length}</span> of{' '}
                        <span className="font-medium">{audits.length}</span> audits
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push('/supplier-audit/reports')}
                        className="w-full sm:w-auto order-1 sm:order-2"
                    >
                        <FileSpreadsheet className="mr-2 h-4 w-4" />
                        Export Reports
                    </Button>
                </CardFooter>
            </Card>
        </SupplierAuditLayout>
    );
}
