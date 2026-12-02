'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, FileCheck, Trash2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Audit, MATERIAL_TYPES, Vendor } from '@/app/lib/audit';
import { mockAudits } from '@/app/lib/mock/audit.data';
import LoadingSpinner from '@/components/LoadingSpinner';
import { SupplierAuditLayout } from '@/components/SupplierAudit/SupplierAuditLayout';

type AuditFormData = {
    id: string;
    reference: string;
    supplierName: string;
    supplierEmail: string;
    supplierPhone: string;
    supplierAddress: string;
    materialTypes: string[];
    auditDate: string;
    comments: string;
    status: 'draft' | 'completed' | 'failed';
    quality: {
        materialQuality: boolean;
        packagingIntegrity: boolean;
        printQuality: boolean;
        colorConsistency: boolean;
        dimensionsAccuracy: boolean;
    };
    safety: {
        certifications: boolean;
        foodSafety: boolean;
        storageConditions: boolean;
        contaminationPrevention: boolean;
    };
};

export default function EditAuditPage() {
    const router = useRouter();
    const params = useParams();
    const routeId = params?.id;
    const id = Array.isArray(routeId) ? routeId[0] : routeId ?? '';

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState<AuditFormData>({
        id: '',
        reference: '',
        supplierName: '',
        supplierEmail: '',
        supplierPhone: '',
        supplierAddress: '',
        materialTypes: [],
        auditDate: new Date().toISOString().split('T')[0],
        comments: '',
        status: 'draft',
        quality: {
            materialQuality: false,
            packagingIntegrity: false,
            printQuality: false,
            colorConsistency: false,
            dimensionsAccuracy: false,
        },
        safety: {
            certifications: false,
            foodSafety: false,
            storageConditions: false,
            contaminationPrevention: false,
        },
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // In a real app, this would be an API call
                // For now, we'll use mock data
                const auditData = mockAudits.find(audit => audit.id === id);

                if (auditData) {
                    setFormData({
                        id: auditData.id,
                        reference: auditData.reference,
                        supplierName: auditData.supplierName,
                        supplierEmail: 'contact@' + auditData.supplierName.toLowerCase().replace(/\s+/g, '') + '.com',
                        supplierPhone: '+94 11 234 5678',
                        supplierAddress: '123 Supplier Street, Colombo, Sri Lanka',
                        materialTypes: [MATERIAL_TYPES[0], MATERIAL_TYPES[1]],
                        auditDate: new Date().toISOString().split('T')[0],
                        comments: 'Initial audit for packaging quality assessment.',
                        status: 'draft',
                        quality: {
                            materialQuality: false,
                            packagingIntegrity: false,
                            printQuality: false,
                            colorConsistency: false,
                            dimensionsAccuracy: false,
                        },
                        safety: {
                            certifications: false,
                            foodSafety: false,
                            storageConditions: false,
                            contaminationPrevention: false,
                        },
                    });
                } else {
                    toast({
                        title: "Error",
                        description: "Audit not found",
                        variant: "destructive",
                    });
                    router.push('/supplier-audit');
                }
            } catch (error) {
                console.error("Error fetching audit data:", error);
                toast({
                    title: "Error",
                    description: "Failed to load audit data",
                    variant: "destructive",
                });
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, router]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleMaterialTypeToggle = (type: string) => {
        setFormData(prev => {
            const materialTypes = prev.materialTypes.includes(type)
                ? prev.materialTypes.filter(t => t !== type)
                : [...prev.materialTypes, type];

            return {
                ...prev,
                materialTypes
            };
        });
    };

    const handleQualityChange = (key: keyof AuditFormData['quality'], checked: boolean) => {
        setFormData(prev => ({
            ...prev,
            quality: {
                ...prev.quality,
                [key]: checked
            }
        }));
    };

    const handleSafetyChange = (key: keyof AuditFormData['safety'], checked: boolean) => {
        setFormData(prev => ({
            ...prev,
            safety: {
                ...prev.safety,
                [key]: checked
            }
        }));
    };

    const handleStatusChange = (status: AuditFormData['status']) => {
        setFormData(prev => ({
            ...prev,
            status
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            // In a real app, this would be an API call to update the audit
            // For now, we'll just simulate a delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            toast({
                title: "Success",
                description: "Supplier audit has been updated successfully",
            });

            router.push('/supplier-audit');
        } catch (error) {
            console.error("Error saving audit:", error);
            toast({
                title: "Error",
                description: "Failed to save audit data",
                variant: "destructive",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <SupplierAuditLayout>
                <div className="flex h-[70vh] items-center justify-center">
                    <LoadingSpinner />
                </div>
            </SupplierAuditLayout>
        );
    }

    return (
        <SupplierAuditLayout>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Supplier Information</CardTitle>
                            <CardDescription>
                                Basic information about the supplier being audited
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="supplierName">Supplier Name</Label>
                                <Input
                                    id="supplierName"
                                    name="supplierName"
                                    value={formData.supplierName}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="supplierEmail">Email</Label>
                                <Input
                                    id="supplierEmail"
                                    name="supplierEmail"
                                    type="email"
                                    value={formData.supplierEmail}
                                    onChange={handleInputChange}
                                    className="w-full"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="supplierPhone">Phone</Label>
                                <Input
                                    id="supplierPhone"
                                    name="supplierPhone"
                                    value={formData.supplierPhone}
                                    onChange={handleInputChange}
                                    className="w-full"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="supplierAddress">Address</Label>
                                <Textarea
                                    id="supplierAddress"
                                    name="supplierAddress"
                                    value={formData.supplierAddress}
                                    onChange={handleInputChange}
                                    rows={3}
                                    className="w-full"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Material Types</CardTitle>
                                <CardDescription>
                                    Select all material types provided by this supplier
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {MATERIAL_TYPES.map(type => (
                                        <div key={type} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`material-${type}`}
                                                checked={formData.materialTypes.includes(type)}
                                                onCheckedChange={() => handleMaterialTypeToggle(type)}
                                            />
                                            <label
                                                htmlFor={`material-${type}`}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                {type}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Audit Status</CardTitle>
                                <CardDescription>Current status of this audit</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Select
                                    value={formData.status}
                                    onValueChange={(value: any) => handleStatusChange(value)}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Audit Checklist</CardTitle>
                        <CardDescription>
                            Complete the checklist for this supplier audit
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="quality">
                            <TabsList className="mb-4 w-full flex">
                                <TabsTrigger value="quality" className="flex-1">Quality Assessment</TabsTrigger>
                                <TabsTrigger value="safety" className="flex-1">Safety & Compliance</TabsTrigger>
                            </TabsList>

                            <TabsContent value="quality" className="space-y-4">
                                <div className="space-y-4">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="materialQuality"
                                            checked={formData.quality.materialQuality}
                                            onCheckedChange={(checked) =>
                                                handleQualityChange('materialQuality', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="materialQuality"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Material quality meets specifications
                                        </label>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="packagingIntegrity"
                                            checked={formData.quality.packagingIntegrity}
                                            onCheckedChange={(checked) =>
                                                handleQualityChange('packagingIntegrity', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="packagingIntegrity"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Packaging maintains integrity during handling
                                        </label>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="printQuality"
                                            checked={formData.quality.printQuality}
                                            onCheckedChange={(checked) =>
                                                handleQualityChange('printQuality', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="printQuality"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Print quality is consistent and clear
                                        </label>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="colorConsistency"
                                            checked={formData.quality.colorConsistency}
                                            onCheckedChange={(checked) =>
                                                handleQualityChange('colorConsistency', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="colorConsistency"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Color consistency across batches
                                        </label>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="dimensionsAccuracy"
                                            checked={formData.quality.dimensionsAccuracy}
                                            onCheckedChange={(checked) =>
                                                handleQualityChange('dimensionsAccuracy', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="dimensionsAccuracy"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Dimensions match specifications accurately
                                        </label>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="safety" className="space-y-4">
                                <div className="space-y-4">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="certifications"
                                            checked={formData.safety.certifications}
                                            onCheckedChange={(checked) =>
                                                handleSafetyChange('certifications', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="certifications"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Required certifications are valid and up-to-date
                                        </label>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="foodSafety"
                                            checked={formData.safety.foodSafety}
                                            onCheckedChange={(checked) =>
                                                handleSafetyChange('foodSafety', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="foodSafety"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Food safety standards compliance
                                        </label>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="storageConditions"
                                            checked={formData.safety.storageConditions}
                                            onCheckedChange={(checked) =>
                                                handleSafetyChange('storageConditions', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="storageConditions"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Proper storage conditions maintained
                                        </label>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="contaminationPrevention"
                                            checked={formData.safety.contaminationPrevention}
                                            onCheckedChange={(checked) =>
                                                handleSafetyChange('contaminationPrevention', checked as boolean)
                                            }
                                        />
                                        <label
                                            htmlFor="contaminationPrevention"
                                            className="text-sm font-medium leading-none"
                                        >
                                            Contamination prevention measures in place
                                        </label>
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>

                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Notes & Comments</CardTitle>
                        <CardDescription>
                            Additional information about this audit
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Textarea
                            id="comments"
                            name="comments"
                            value={formData.comments}
                            onChange={handleInputChange}
                            placeholder="Enter any additional comments about this audit..."
                            rows={4}
                            className="w-full"
                        />
                    </CardContent>
                    <CardFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2 sticky bottom-0 bg-white z-10 border-t">
                        <Button variant="outline" type="button" className="w-full sm:w-auto">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                        </Button>
                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() => router.push('/supplier-audit')}
                                className="w-full sm:w-auto"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                                {saving ? (
                                    <>
                                        <Spinner className="mr-2 h-4 w-4" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Changes
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardFooter>
                </Card>
            </form>
        </SupplierAuditLayout>
    );
}
