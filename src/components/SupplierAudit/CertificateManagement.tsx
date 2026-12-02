'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Calendar } from '@/components/ui/calendar';
import { Check, ChevronsUpDown, Calendar as CalendarIcon, Plus, X, Upload, Camera } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

// Sample certificates for dropdown
const certificates = [
    { id: '1', name: 'ISO 9001' },
    { id: '2', name: 'ISO 14001' },
    { id: '3', name: 'ISO 45001' },
    { id: '4', name: 'GOTS Certification' },
    { id: '5', name: 'Fair Trade Certification' },
    { id: '6', name: 'GMP Certification' },
    { id: '7', name: 'HACCP Certification' },
    { id: '8', name: 'BRC Certification' },
];

type CertificateField = {
    id: string;
    certificateId: string;
    certificateName: string;
    expiryDate?: Date;
    attachmentUrl: string;
    attachmentType: string;
};

type CertificateFormValues = {
    certificates: CertificateField[];
};

export function CertificateManagement() {
    const { control, formState: { errors }, register, setValue, watch } = useFormContext<CertificateFormValues>();

    const { fields, append, remove } = useFieldArray<CertificateFormValues>({
        control,
        name: 'certificates',
    });

    const [dateOpen, setDateOpen] = useState<number | null>(null);
    const [certificateOpen, setCertificateOpen] = useState<number | null>(null);

    const handleAddCertificate = () => {
        append({
            id: Date.now().toString(),
            certificateId: '',
            certificateName: '',
            expiryDate: undefined,
            attachmentUrl: '',
            attachmentType: 'upload'
        });
    };

    const handleCertificateSelect = (index: number, id: string, name: string) => {
        setValue(`certificates.${index}.certificateId`, id, { shouldValidate: true });
        setValue(`certificates.${index}.certificateName`, name, { shouldValidate: true });
        setCertificateOpen(null);
    };

    const handleDateSelect = (index: number, date: Date | undefined) => {
        setValue(`certificates.${index}.expiryDate`, date, { shouldValidate: true });
        setDateOpen(null);
    };

    return (
        <Card className="mb-4 shadow-sm overflow-hidden">
            <CardHeader className="pb-2 pt-3 px-4 sm:px-6 sm:pt-4 sm:pb-3">
                <CardTitle className="text-sm sm:text-lg font-medium">Certificate Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6 py-3">
                {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 gap-1 sm:gap-2 p-1 sm:p-3 border rounded-md relative overflow-hidden mb-1 sm:mb-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0.5 sm:right-1 top-0.5 sm:top-1 h-4 sm:h-6 w-4 sm:w-6"
                            onClick={() => remove(index)}
                        >
                            <X className="h-2.5 sm:h-4 w-2.5 sm:w-4" />
                        </Button>

                        {/* Certificate Name Dropdown */}
                        <div className="grid grid-cols-1 gap-1 sm:gap-2">
                            <Label className="text-xs sm:text-sm mb-0.5 sm:mb-1 block">Certificate *</Label>
                            <div>
                                <Popover open={certificateOpen === index} onOpenChange={(open) => setCertificateOpen(open ? index : null)}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={certificateOpen === index}
                                            className="w-full justify-between h-7 sm:h-9 text-xs sm:text-sm"
                                        >
                                            <span className="truncate">{field.certificateName || "Select certificate..."}</span>
                                            <ChevronsUpDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="p-0 w-[--radix-popover-trigger-width]" align="start">
                                        <Command shouldFilter={false} className="max-h-[200px] sm:max-h-[300px]">
                                            <CommandInput placeholder="Search..." className="h-7 sm:h-9 text-xs sm:text-sm" />
                                            <CommandList className="max-h-[160px] sm:max-h-[250px]">
                                                <CommandEmpty>None found</CommandEmpty>
                                                <CommandGroup>
                                                    {certificates
                                                        .filter(cert =>
                                                            cert.name.toLowerCase().includes((watch(`certificates.${index}.certificateName`) || '').toLowerCase())
                                                        )
                                                        .map(cert => (
                                                            <CommandItem
                                                                key={cert.id}
                                                                value={cert.name}
                                                                onSelect={() => handleCertificateSelect(index, cert.id, cert.name)}
                                                                className="text-xs py-1"
                                                            >
                                                                <Check
                                                                    className={cn(
                                                                        "mr-1 h-3 w-3",
                                                                        watch(`certificates.${index}.certificateId`) === cert.id
                                                                            ? "opacity-100"
                                                                            : "opacity-0"
                                                                    )}
                                                                />
                                                                <span className="truncate">{cert.name}</span>
                                                            </CommandItem>
                                                        ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                                {errors.certificates?.[index]?.certificateName && (
                                    <p className="mt-1 text-sm text-destructive">
                                        Certificate name is required
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Expiry Date */}
                        <div className="grid grid-cols-1 gap-1 sm:gap-2">
                            <Label className="text-xs sm:text-sm mb-0.5 sm:mb-1 block">Expiry Date *</Label>
                            <div>
                                <Popover open={dateOpen === index} onOpenChange={(open) => setDateOpen(open ? index : null)}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className="w-full justify-start text-left font-normal h-7 sm:h-9 text-xs sm:text-sm"
                                        >
                                            <CalendarIcon className="mr-1 sm:mr-2 h-3 sm:h-4 w-3 sm:w-4" />
                                            <span className="truncate">
                                                {field.expiryDate ? format(new Date(field.expiryDate), 'PPP') : "Pick a date"}
                                            </span>
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.expiryDate ? new Date(field.expiryDate) : undefined}
                                            onSelect={(date) => handleDateSelect(index, date)}
                                            initialFocus
                                            disabled={(date) => date < new Date()}
                                            className="rounded-md border"
                                        />
                                    </PopoverContent>
                                </Popover>
                                {errors.certificates?.[index]?.expiryDate && (
                                    <p className="mt-1 text-sm text-destructive">
                                        Expiry date is required
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Attachment */}
                        <div className="grid grid-cols-1 gap-1 sm:gap-2">
                            <Label className="text-xs sm:text-sm mb-0.5 sm:mb-1 block">Attachment *</Label>
                            <div>
                                <div className="flex flex-col xs:flex-row gap-1 sm:gap-2">
                                    <Input
                                        type="file"
                                        accept="image/*,application/pdf"
                                        className="hidden"
                                        id={`attachment-upload-${index}`}
                                        {...register(`certificates.${index}.attachmentUrl`)}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full xs:w-auto text-xs sm:text-sm h-7 sm:h-9"
                                        onClick={() => {
                                            setValue(`certificates.${index}.attachmentType`, 'upload');
                                            document.getElementById(`attachment-upload-${index}`)?.click();
                                        }}
                                    >
                                        <Upload className="mr-1 sm:mr-2 h-3 sm:h-4 w-3 sm:w-4" />
                                        <span className="truncate sm:hidden">Upload</span>
                                        <span className="truncate hidden sm:inline">Upload File</span>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full xs:w-auto text-xs sm:text-sm h-7 sm:h-9"
                                        onClick={() => setValue(`certificates.${index}.attachmentType`, 'camera')}
                                    >
                                        <Camera className="mr-1 sm:mr-2 h-3 sm:h-4 w-3 sm:w-4" />
                                        <span className="truncate sm:hidden">Photo</span>
                                        <span className="truncate hidden sm:inline">Take Photo</span>
                                    </Button>
                                </div>
                                {watch(`certificates.${index}.attachmentUrl`) && (
                                    <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-muted-foreground truncate">
                                        File: {watch(`certificates.${index}.attachmentUrl`).split("\\").pop()}
                                    </p>
                                )}
                                {(errors.certificates as any)?.[index]?.attachmentUrl && (
                                    <p className="text-xs sm:text-sm text-destructive">
                                        Attachment required
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                <Button
                    type="button"
                    variant="outline"
                    className="w-full mt-2 sm:mt-3 py-3 sm:py-4 text-xs sm:text-sm text-primary border-dashed border-primary/50 hover:bg-primary/5"
                    onClick={handleAddCertificate}
                >
                    <Plus className="mr-1 sm:mr-2 h-3 sm:h-4 w-3 sm:w-4" />
                    Add Certificate
                </Button>
            </CardContent>
        </Card>
    );
}
