'use client'
import React, { useState } from 'react'
import { Plus, X, Trash2 } from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'

interface StandardEntry {
    id: string
    name: string
    weight: number
    reference: string
    errors?: {
        name?: string
        weight?: string
    }
}

interface MultipleStandardsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSubmit: (standards: StandardEntry[]) => Promise<void>
    countries: any[]
    countrySearch: string
    setCountrySearch: (search: string) => void
}

export const MultipleStandardsDialog: React.FC<MultipleStandardsDialogProps> = ({
    open,
    onOpenChange,
    onSubmit,
    countries,
    countrySearch,
    setCountrySearch,
}) => {
    const [standards, setStandards] = useState<StandardEntry[]>([
        { id: '1', name: '', weight: 1, reference: '' }
    ])
    const [isSubmitting, setIsSubmitting] = useState(false)

    const addNewStandard = () => {
        const newStandard: StandardEntry = {
            id: Date.now().toString(),
            name: '',
            weight: 1,
            reference: ''
        }
        setStandards(prev => [...prev, newStandard])
    }

    const removeStandard = (id: string) => {
        if (standards.length > 1) {
            setStandards(prev => prev.filter(std => std.id !== id))
        }
    }

    const updateStandard = (id: string, field: keyof StandardEntry, value: string | number) => {
        setStandards(prev => prev.map(std => {
            if (std.id === id) {
                const updated = { ...std, [field]: value }

                // Clear errors when user starts typing
                if (updated.errors) {
                    const newErrors = { ...updated.errors }
                    if (field === 'name' && value) delete newErrors.name
                    if (field === 'weight' && value) delete newErrors.weight
                    updated.errors = Object.keys(newErrors).length > 0 ? newErrors : undefined
                }

                return updated
            }
            return std
        }))
    }

    const validateStandards = (): boolean => {
        let isValid = true
        const updatedStandards = standards.map(std => {
            const errors: any = {}

            if (!std.name.trim()) {
                errors.name = 'Name is required'
                isValid = false
            }

            if (std.weight < 1) {
                errors.weight = 'Weight must be at least 1g'
                isValid = false
            }

            return { ...std, errors: Object.keys(errors).length > 0 ? errors : undefined }
        })

        // Check for duplicate names
        const names = updatedStandards.map(std => std.name.trim().toLowerCase()).filter(Boolean)
        const duplicates = names.filter((name, index) => names.indexOf(name) !== index)

        if (duplicates.length > 0) {
            const updatedWithDuplicates = updatedStandards.map(std => {
                if (duplicates.includes(std.name.trim().toLowerCase())) {
                    return {
                        ...std,
                        errors: { ...std.errors, name: 'Duplicate name found' }
                    }
                }
                return std
            })
            setStandards(updatedWithDuplicates)
            isValid = false
        } else {
            setStandards(updatedStandards)
        }

        return isValid
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateStandards()) return

        setIsSubmitting(true)
        try {
            const validStandards = standards.filter(std => std.name.trim())
            await onSubmit(validStandards)

            // Reset form
            setStandards([{ id: '1', name: '', weight: 1, reference: '' }])
            onOpenChange(false)
        } catch (error) {
            console.error('Error submitting standards:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const validStandardsCount = standards.filter(std => std.name.trim()).length

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="border-[#875A7B] sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-[#875A7B] flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Add Multiple Tea Standards
                    </DialogTitle>
                    <DialogDescription>
                        Add multiple tea standards at once. You can add, edit, and remove standards before submitting them all together.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4 py-4">
                        {/* Standards Counter */}
                        <div className="flex items-center justify-between">
                            <Badge variant="outline" className="text-[#875A7B] border-[#875A7B]/30">
                                {validStandardsCount} standard{validStandardsCount !== 1 ? 's' : ''} ready
                            </Badge>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={addNewStandard}
                                className="text-[#875A7B] border-[#875A7B]/30 hover:bg-[#875A7B]/10"
                            >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Another
                            </Button>
                        </div>

                        {/* Standards List */}
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {standards.map((standard, index) => (
                                <Card key={standard.id} className="border-[#875A7B]/20">
                                    <CardContent className="p-4">
                                        <div className="flex items-start gap-3">
                                            <div className="flex-1 space-y-3">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Badge variant="secondary" className="text-xs">
                                                        #{index + 1}
                                                    </Badge>
                                                    {standards.length > 1 && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeStandard(standard.id)}
                                                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                    {/* Name Field */}
                                                    <div className="space-y-1">
                                                        <Label className="text-sm text-[#875A7B]">
                                                            Name <span className="text-red-500">*</span>
                                                        </Label>
                                                        <Input
                                                            value={standard.name}
                                                            onChange={(e) => updateStandard(standard.id, 'name', e.target.value)}
                                                            className={`border-[#875A7B]/20 ${standard.errors?.name ? 'border-red-300 focus:border-red-500' : ''}`}
                                                            placeholder="Enter standard name"
                                                        />
                                                        {standard.errors?.name && (
                                                            <p className="text-xs text-red-500">{standard.errors.name}</p>
                                                        )}
                                                    </div>

                                                    {/* Weight Field */}
                                                    <div className="space-y-1">
                                                        <Label className="text-sm text-[#875A7B]">
                                                            Weight (g) <span className="text-red-500">*</span>
                                                        </Label>
                                                        <Input
                                                            type="number"
                                                            min="1"
                                                            max="9999"
                                                            value={standard.weight}
                                                            onChange={(e) => updateStandard(standard.id, 'weight', parseInt(e.target.value) || 1)}
                                                            className={`border-[#875A7B]/20 ${standard.errors?.weight ? 'border-red-300 focus:border-red-500' : ''}`}
                                                        />
                                                        {standard.errors?.weight && (
                                                            <p className="text-xs text-red-500">{standard.errors.weight}</p>
                                                        )}
                                                    </div>

                                                    {/* Reference Field */}
                                                    <div className="space-y-1">
                                                        <Label className="text-sm text-[#875A7B]">Reference</Label>
                                                        <Input
                                                            value={standard.reference}
                                                            onChange={(e) => updateStandard(standard.id, 'reference', e.target.value)}
                                                            className="border-[#875A7B]/20"
                                                            placeholder="Optional reference"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>


                    </div>

                    <DialogFooter className="border-t pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="border-[#875A7B]/20 text-[#875A7B]"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="bg-[#875A7B] text-white hover:bg-[#875A7B]/90"
                            disabled={isSubmitting || validStandardsCount === 0}
                        >
                            {isSubmitting ? (
                                <>Adding...</>
                            ) : (
                                <>
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add {validStandardsCount} Standard{validStandardsCount !== 1 ? 's' : ''}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}