'use client'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import React from 'react'


interface NewStandardDialogProps {
    showNewStandardDialog: boolean
    setShowNewStandardDialog: (show: boolean) => void
    newStandardName: string
    newStandardWeight: number
    newStandardReference: string

    setNewStandardName: (name: string) => void
    setNewStandardWeight: (weight: number) => void
    setNewStandardReference: (reference: string) => void
    handleAddNewStandard: (e: React.FormEvent) => Promise<void>
}

export const NewStandardDialog: React.FC<NewStandardDialogProps> = ({
    showNewStandardDialog,
    setShowNewStandardDialog,
    newStandardName,
    newStandardWeight,
    newStandardReference,

    setNewStandardName,
    setNewStandardWeight,
    setNewStandardReference,
    handleAddNewStandard,
}) => {
    return (
        <Dialog open={showNewStandardDialog} onOpenChange={setShowNewStandardDialog}>
            <DialogContent className="border-[#875A7B] sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-[#875A7B]">Add New Tea Standard</DialogTitle>
                    <DialogDescription>
                        Create a new tea standard that isn&apos;t in the predefined list.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddNewStandard}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="standard-name" className="text-right text-[#875A7B]">Name</Label>
                            <Input
                                id="standard-name"
                                value={newStandardName}
                                onChange={(e) => setNewStandardName(e.target.value)}
                                className="col-span-3 border-[#875A7B]/20"
                                placeholder="Enter tea standard name"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="standard-weight" className="text-right text-[#875A7B]">Net Weight (g)</Label>
                            <Input
                                id="standard-weight"
                                type="number"
                                value={newStandardWeight}
                                onChange={(e) => setNewStandardWeight(Number(e.target.value) || 1)}
                                className="col-span-3 border-[#875A7B]/20"
                                min="1"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="standard-reference" className="text-right text-[#875A7B]">Reference</Label>
                            <Input
                                id="standard-reference"
                                value={newStandardReference}
                                onChange={(e) => setNewStandardReference(e.target.value)}
                                className="col-span-3 border-[#875A7B]/20"
                                placeholder="Optional reference information"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowNewStandardDialog(false)}
                            className="border-[#875A7B]/20 text-[#875A7B]"
                        >
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-[#875A7B] text-white hover:bg-[#875A7B]">
                            Add Standard
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
