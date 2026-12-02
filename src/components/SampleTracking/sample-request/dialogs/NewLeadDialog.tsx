'use client'
import React from 'react'
import { Plus } from 'lucide-react'
import { Country } from '../types/indext'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'


interface NewLeadDialogProps {
    showNewLeadDialog: boolean
    setShowNewLeadDialog: (show: boolean) => void
    newLeadName: string
    newLeadAddress: string
    newLeadCountry: string
    newLeadEmail: string
    newLeadPhone: string
    countrySearch: string
    countries: Country[]

    setNewLeadName: (name: string) => void
    setNewLeadAddress: (address: string) => void
    setNewLeadCountry: (country: string) => void
    setNewLeadEmail: (email: string) => void
    setNewLeadPhone: (phone: string) => void
    setCountrySearch: (search: string) => void
    handleAddNewLead: (e: React.FormEvent) => Promise<void>
}

export const NewLeadDialog: React.FC<NewLeadDialogProps> = ({
    showNewLeadDialog,
    setShowNewLeadDialog,
    newLeadName,
    newLeadAddress,
    newLeadCountry,
    newLeadEmail,
    newLeadPhone,
    countrySearch,
    countries,

    setNewLeadName,
    setNewLeadAddress,
    setNewLeadCountry,
    setNewLeadEmail,
    setNewLeadPhone,
    setCountrySearch,
    handleAddNewLead,
}) => {
    return (
        <Dialog open={showNewLeadDialog} onOpenChange={setShowNewLeadDialog}>
            <DialogContent className="border-[#875A7B] sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-[#875A7B]">Add New Lead</DialogTitle>
                    <DialogDescription>
                        Create a new lead for your sample request.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddNewLead}>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label className="text-[#875A7B]" htmlFor="lead-name">Lead Name</Label>
                            <Input
                                id="lead-name"
                                value={newLeadName}
                                onChange={(e) => setNewLeadName(e.target.value)}
                                className="border-[#875A7B]/20"
                                placeholder="Enter lead name"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[#875A7B]" htmlFor="lead-address">Address</Label>
                            <Input
                                id="lead-address"
                                value={newLeadAddress}
                                onChange={(e) => setNewLeadAddress(e.target.value)}
                                className="border-[#875A7B]/20"
                                placeholder="Enter lead address"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[#875A7B]" htmlFor="lead-country">Country</Label>
                            <Select value={newLeadCountry} onValueChange={setNewLeadCountry}>
                                <SelectTrigger className="border-[#875A7B]/20 group hover:border-[#875A7B]/50">
                                    <SelectValue>
                                        {countries.find(country => country.id.toString() === newLeadCountry)?.name ||
                                            (<span className="text-gray-400">Select country</span>)
                                        }
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent className="max-h-60 overflow-y-auto">
                                    <div className="p-2 sticky top-0 bg-white z-10 border-b">
                                        <input
                                            type="text"
                                            placeholder="Filter countries..."
                                            className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-[#875A7B] focus:border-[#875A7B] transition"
                                            value={countrySearch}
                                            onChange={e => {
                                                e.stopPropagation();
                                                setCountrySearch(e.target.value);
                                            }}
                                            onKeyDown={e => e.stopPropagation()}
                                            onFocus={e => e.stopPropagation()}
                                            onBlur={e => e.stopPropagation()}
                                        />
                                    </div>
                                    {countries
                                        .filter(country =>
                                            !countrySearch ||
                                            (typeof country.name === "string" &&
                                                country.name.toLowerCase().includes(countrySearch.toLowerCase()))
                                        )
                                        .map(country => (
                                            <SelectItem
                                                key={country.id}
                                                value={country.id.toString()}
                                                className="hover:bg-[#875A7B]/10 focus:bg-[#875A7B]/20"
                                            >
                                                <span className="text-sm font-medium">{country.name}</span>
                                                <span className="text-xs text-gray-500 ml-2">{country.code}</span>
                                            </SelectItem>
                                        ))
                                    }
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[#875A7B]" htmlFor="lead-email">Email</Label>
                            <Input
                                id="lead-email"
                                type="email"
                                value={newLeadEmail}
                                onChange={(e) => setNewLeadEmail(e.target.value)}
                                className="border-[#875A7B]/20"
                                placeholder="Enter lead email"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[#875A7B]" htmlFor="lead-phone">Phone</Label>
                            <Input
                                id="lead-phone"
                                value={newLeadPhone}
                                onChange={(e) => setNewLeadPhone(e.target.value)}
                                className="border-[#875A7B]/20"
                                placeholder="Enter lead phone"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowNewLeadDialog(false)}
                            className="border-[#875A7B]/20 text-[#875A7B]"
                        >
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-[#875A7B] text-white hover:bg-[#875A7B]">
                            <Plus className="h-4 w-4 mr-1" />
                            Add Lead
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}