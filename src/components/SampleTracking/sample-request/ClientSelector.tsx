'use client'
import React from 'react'
import { SearchIcon, X, Users, UserCheck, Building2, User, Plus } from 'lucide-react'
import { ClientFilterType, Customer, Lead } from './types/indext'

import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'


interface ClientSelectorProps {
    selectedClient: Lead | Customer | null
    clientSelectionOpen: boolean
    searchQuery: string
    selectedClientFilter: ClientFilterType
    filteredClients: (Lead | Customer)[]
    isLoadingCustomers: boolean
    customerCount: number
    leadCount: number
    totalCount: number
    handleClientSelect: (client: Lead | Customer) => void
    handleClientSelectionOpenChange: (open: boolean) => void
    handleClientFilterChange: (filter: ClientFilterType) => void
    setShowNewLeadDialog: (show: boolean) => void
    setClientSelectionOpen: (open: boolean) => void
    setSearchQuery: (query: string) => void
    getClientInitials: (name: string) => string
    getTypeIcon: (type: string) => React.ComponentType<{ className?: string }>
    getTypeColor: (type: string) => string
    getTypeLabel: (type: string) => string
}

export const ClientSelector: React.FC<ClientSelectorProps> = ({
    selectedClient,
    clientSelectionOpen,
    searchQuery,
    selectedClientFilter,
    filteredClients,
    customerCount,
    leadCount,
    totalCount,
    handleClientSelect,
    handleClientSelectionOpenChange,
    handleClientFilterChange,
    setShowNewLeadDialog,
    setClientSelectionOpen,
    setSearchQuery,
    getClientInitials,
    getTypeIcon,
    getTypeColor,
    getTypeLabel,
    isLoadingCustomers
}) => {
    // Create a ref for the popover content
    const popoverRef = React.useRef<HTMLDivElement>(null);

    return (
        <div className="space-y-3 border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <span className="inline-block text-large font-bold text-[#875A7B] uppercase tracking-wide mb-1">
                        Step 1
                    </span>
                    <Label className="text-[#875A7B] font-semibold text-base flex items-center gap-2">
                        <UserCheck className="h-4 w-4" />
                        Select Client
                    </Label>
                    <p className="text-xs text-gray-600">Choose an existing client or add a new lead</p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs text-[#875A7B] border-[#875A7B]/20 hover:bg-[#875A7B]/10 hover:border-[#875A7B]/40 transition-colors"
                    onClick={() => setShowNewLeadDialog(true)}
                >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Lead
                </Button>
            </div>

            {/* Add a relative container to ensure proper positioning */}
            <div className="relative">
                <Popover
                    open={clientSelectionOpen}
                    onOpenChange={handleClientSelectionOpenChange}
                >
                    <PopoverTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            role="combobox"
                            aria-expanded={clientSelectionOpen}
                            className="w-full justify-start h-12 p-3 border-[#875A7B]/20 hover:border-[#875A7B]/40 hover:bg-[#875A7B]/5 text-sm transition-all duration-200"
                        >
                            {selectedClient ? (
                                <div className="flex items-center gap-3 w-full min-w-0">
                                    <Avatar className="h-8 w-8 flex-shrink-0 ring-2 ring-[#875A7B]/20">
                                        <AvatarFallback className={`${getTypeColor(selectedClient.type)} text-sm font-semibold`}>
                                            {getClientInitials(selectedClient.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 text-left min-w-0">
                                        <div className="font-semibold text-sm truncate text-gray-900">{selectedClient.name}</div>
                                        <div className="text-xs text-gray-500 truncate mt-0.5">
                                            {getTypeLabel(selectedClient.type)}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 text-gray-500">
                                    <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                                        <UserCheck className="h-4 w-4" />
                                    </div>
                                    <div className="text-left">
                                        <span className="text-sm font-medium">Select client or lead</span>
                                        <p className="text-xs text-gray-400 mt-0.5">Choose from existing options</p>
                                    </div>
                                </div>
                            )}
                            <span className={`transition-transform duration-200 flex-shrink-0 ml-auto ${clientSelectionOpen ? 'rotate-180' : ''}`}>
                                ▼
                            </span>
                        </Button>
                    </PopoverTrigger>

                    {/* Fix z-index and add ref for position management */}
                    <PopoverContent
                        className="w-[400px] p-0"
                        align="start"
                        sideOffset={5}
                        ref={popoverRef}
                        style={{ zIndex: 50 }}
                        onInteractOutside={(e) => {
                            // This helps prevent focus issues on certain elements
                            if (e.target &&
                                (e.target as HTMLElement).closest('.custom-button-class')) {
                                e.preventDefault();
                            }
                        }}
                    >
                        <div className="p-4 border-b bg-gray-50/50">
                            <div className="relative mb-3">
                                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#875A7B]" />
                                <Input
                                    placeholder="Search clients and leads..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 h-9 text-sm border-[#875A7B]/20 focus:border-[#875A7B] focus:ring-[#875A7B]/20"
                                    autoFocus
                                />
                            </div>
                            <div className="flex gap-1 bg-white rounded-lg p-1 border border-[#875A7B]/10">
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleClientFilterChange('all')}
                                    className={`flex-1 h-7 text-xs transition-all ${selectedClientFilter === 'all' ? 'bg-[#875A7B] text-white shadow-sm' : 'bg-transparent text-gray-600 hover:bg-[#875A7B]/10'}`}
                                >
                                    All ({totalCount})
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleClientFilterChange('customer')}
                                    className={`flex-1 h-7 text-xs transition-all ${selectedClientFilter === 'customer' ? 'bg-[#875A7B] text-white shadow-sm' : 'bg-transparent text-gray-600 hover:bg-[#875A7B]/10'}`}
                                >
                                    Customers ({customerCount})
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleClientFilterChange('lead')}
                                    className={`flex-1 h-7 text-xs transition-all ${selectedClientFilter === 'lead' ? 'bg-[#875A7B] text-white shadow-sm' : 'bg-transparent text-gray-600 hover:bg-[#875A7B]/10'}`}
                                >
                                    Leads ({leadCount})
                                </Button>
                            </div>
                        </div>

                        {/* Loading state for clients */}
                        {isLoadingCustomers ? (
                            <div className="p-8 text-center text-gray-500">
                                <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-[#875A7B] border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                                <p className="text-sm font-medium mt-3">Loading clients...</p>
                            </div>
                        ) : (
                            <div className="max-h-64 overflow-y-auto">
                                {filteredClients.length === 0 ? (
                                    <div className="p-8 text-center text-gray-500">
                                        <UserCheck className="h-10 w-10 mx-auto mb-3 opacity-30" />
                                        <p className="text-sm font-medium">No clients found</p>
                                        <p className="text-xs text-gray-400 mt-1">Try adjusting your search</p>
                                    </div>
                                ) : (
                                    <div className="p-2">
                                        {filteredClients.map((client, index) => {
                                            const TypeIcon = getTypeIcon(client.type)
                                            return (
                                                <div
                                                    key={client?.id || index || (client as any)?.lead_id}
                                                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#875A7B]/5 cursor-pointer transition-colors border border-transparent hover:border-[#875A7B]/20"
                                                    onClick={() => handleClientSelect(client)}
                                                >
                                                    <Avatar className="h-8 w-8 flex-shrink-0 ring-2 ring-white shadow-sm">
                                                        <AvatarFallback className={`${getTypeColor(client.type)} text-sm font-semibold`}>
                                                            {getClientInitials(client.name)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="font-semibold text-sm text-gray-900 truncate">
                                                                {client.name}
                                                            </span>
                                                            <Badge variant="outline" className={`text-xs h-5 ${getTypeColor(client.type)} font-medium`}>
                                                                <TypeIcon className="h-3 w-3 mr-1" />
                                                                {getTypeLabel(client.type)}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        )}
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    )
}