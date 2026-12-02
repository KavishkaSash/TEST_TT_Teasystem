import React, { useState, useMemo } from 'react';
import { Package, Scale, Check, X, Edit, Save, RotateCcw, Edit2 } from 'lucide-react';

// Your existing BlendDetail interface
interface BlendDetail {
    id: string;
    blendNo: string;
    lotNo: string;
    standard: string;
    boxNo: string;
    gardenMark: string;
    grade?: string;
    weight: number;
    freeBags: number;
    invoiceNo: string | null;
}

interface BlendDetailsTableProps {
    blendDetails: BlendDetail[];
    onSelectionChange?: (selectedData: BlendDetail[]) => void;
    title?: string;
}

const BlendDetailsTable: React.FC<BlendDetailsTableProps> = ({
    blendDetails = [],
    onSelectionChange,
    title = "Blend Details",
}) => {
    const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
    const [selectAll, setSelectAll] = useState<boolean>(false);
    const [itemWeights, setItemWeights] = useState<{ [key: string]: number }>({});

    // New bulk edit states
    const [isBulkEditMode, setIsBulkEditMode] = useState<boolean>(false);
    const [bulkEditValue, setBulkEditValue] = useState<string>('');
    const [bulkEditField, setBulkEditField] = useState<'weight' | 'freeBags'>('weight');
    const [originalWeights, setOriginalWeights] = useState<{ [key: string]: number }>({});

    // Your existing deduplication logic
    const uniqueBlendDetails = useMemo(() => {
        const unique = blendDetails.filter((item, index, self) =>
            index === self.findIndex(t => t.id === item.id)
        );

        const newWeights: { [key: string]: number } = {};
        unique.forEach(item => {
            if (!(item.id in itemWeights)) {
                newWeights[item.id] = 100;
            }
        });

        if (Object.keys(newWeights).length > 0) {
            setItemWeights(prev => ({ ...prev, ...newWeights }));
        }

        return unique.map(item => ({
            ...item,
            weight: itemWeights[item.id] !== undefined ? itemWeights[item.id] : 100
        }));
    }, [blendDetails, itemWeights]);

    // Your existing selection handlers
    const handleSelectAll = (): void => {
        const newSelectAll = !selectAll;
        if (newSelectAll) {
            const allIds = new Set(uniqueBlendDetails.map(blend => blend.id));
            setSelectedItems(allIds);
            onSelectionChange?.(uniqueBlendDetails);
        } else {
            setSelectedItems(new Set());
            onSelectionChange?.([]);
        }
        setSelectAll(newSelectAll);
    };

    const handleSelectItem = (id: string): void => {
        const newSelectedItems = new Set(selectedItems);
        if (newSelectedItems.has(id)) {
            newSelectedItems.delete(id);
        } else {
            newSelectedItems.add(id);
        }

        setSelectedItems(newSelectedItems);
        setSelectAll(newSelectedItems.size === uniqueBlendDetails.length);

        const selectedData = uniqueBlendDetails.filter(item =>
            newSelectedItems.has(item.id)
        );
        onSelectionChange?.(selectedData);
    };

    // Enhanced weight change handler
    const handleWeightChange = (id: string, newWeight: number): void => {
        setItemWeights(prev => ({
            ...prev,
            [id]: newWeight
        }));

        if (selectedItems.has(id)) {
            const selectedData = uniqueBlendDetails
                .map(item => ({
                    ...item,
                    weight: item.id === id ? newWeight : (itemWeights[item.id] !== undefined ? itemWeights[item.id] : 100)
                }))
                .filter(item => selectedItems.has(item.id));
            onSelectionChange?.(selectedData);
        }
    };

    // New bulk edit handlers
    const startBulkEdit = (): void => {
        if (selectedItems.size === 0) {
            alert('Please select items to bulk edit');
            return;
        }

        // Store original weights for cancel functionality
        setOriginalWeights({ ...itemWeights });
        setIsBulkEditMode(true);
        setBulkEditValue('');
    };

    const applyBulkEdit = (): void => {
        if (!bulkEditValue.trim()) {
            alert('Please enter a value');
            return;
        }

        const value = parseFloat(bulkEditValue);
        if (isNaN(value) || value < 0) {
            alert('Please enter a valid positive number');
            return;
        }

        const updatedWeights = { ...itemWeights };
        selectedItems.forEach(id => {
            if (bulkEditField === 'weight') {
                updatedWeights[id] = value;
            }
            // Note: freeBags is read-only in your original component
            // If you want to make it editable, you'd need to add state for it
        });

        setItemWeights(updatedWeights);
        setIsBulkEditMode(false);
        setBulkEditValue('');

        // Update selected data
        const selectedData = uniqueBlendDetails
            .map(item => ({
                ...item,
                weight: updatedWeights[item.id] !== undefined ? updatedWeights[item.id] : 100
            }))
            .filter(item => selectedItems.has(item.id));
        onSelectionChange?.(selectedData);
    };

    const cancelBulkEdit = (): void => {
        setItemWeights(originalWeights);
        setIsBulkEditMode(false);
        setBulkEditValue('');

        // Restore selected data
        const selectedData = uniqueBlendDetails
            .map(item => ({
                ...item,
                weight: originalWeights[item.id] !== undefined ? originalWeights[item.id] : 100
            }))
            .filter(item => selectedItems.has(item.id));
        onSelectionChange?.(selectedData);
    };

    const getGradeColor = (grade?: string): string => {
        if (!grade) return 'bg-gray-100 text-gray-600';
        if (grade.includes('A+')) return 'bg-emerald-100 text-emerald-800';
        if (grade.includes('A')) return 'bg-green-100 text-green-800';
        if (grade.includes('B')) return 'bg-yellow-100 text-yellow-800';
        return 'bg-blue-100 text-blue-800';
    };

    if (uniqueBlendDetails.length === 0) {
        return null;
    }

    const selectedData = uniqueBlendDetails.filter(item => selectedItems.has(item.id));
    const totalWeight = selectedData.reduce((sum, item) => sum + item.weight, 0);
    const totalFreeBags = selectedData.reduce((sum, item) => sum + item.freeBags, 0);

    return (
        <div className="w-full">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                        {selectedItems.size} of {uniqueBlendDetails.length} items selected
                    </p>

                    {/* Bulk Edit Controls */}
                    {selectedItems.size > 0 && !isBulkEditMode && (
                        <button
                            onClick={startBulkEdit}
                            className="h-8 px-3 border-gray-300 text-gray-800 hover:bg-gray-100 font-medium border rounded text-xs bg-white transition-colors flex items-center"

                        >
                            <Edit2 className="h-3 w-3 mr-1" />
                            <span className="text-xs">Bulk Edit</span>
                        </button>
                    )}

                </div>
            </div>

            {/* Bulk Edit Panel */}
            {isBulkEditMode && (
                <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">

                    <h4 className="text-sm font-semibold text-gray-800 mb-3">

                        Bulk Edit - {selectedItems.size} selected items
                    </h4>
                    <div className="flex items-center gap-3">
                        <select
                            value={bulkEditField}
                            onChange={(e) => setBulkEditField(e.target.value as 'weight' | 'freeBags')}
                            className="h-8 px-3 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-gray-300 bg-white hover:bg-gray-100 font-medium"

                        >
                            <option value="weight">Weight (g)</option>
                            {/* Add more fields as needed */}
                        </select>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="Enter new value"
                            value={bulkEditValue}
                            onChange={(e) => setBulkEditValue(e.target.value)}
                            className="h-8 px-3 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-gray-300 bg-white hover:bg-gray-100 font-medium"

                        />
                        <button
                            onClick={applyBulkEdit}
                            className="h-8 px-3 border border-green-300 text-green-700 hover:bg-green-50 font-medium flex items-center rounded text-xs bg-white transition-colors"
                        >
                            <Save className="h-3 w-3 mr-1" />
                            <span className="text-xs">Apply</span>
                        </button>
                        <button
                            onClick={cancelBulkEdit}
                            className="h-8 px-3 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium flex items-center rounded text-xs bg-white transition-colors"
                        >
                            <RotateCcw className="h-3 w-3 mr-1" />
                            <span className="text-xs">Cancel</span>
                        </button>
                    </div>
                </div>
            )}


            {/* Your existing table code remains the same */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        {/* Table header and body remain exactly the same as your original */}
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left">
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={selectAll}
                                            onChange={handleSelectAll}
                                            className="h-8 px-3 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-gray-300 bg-white hover:bg-gray-100 font-medium"

                                        />
                                        <span className="ml-2 text-xs font-medium text-gray-500 uppercase">
                                            Select All
                                        </span>
                                    </div>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Blend Info
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Lot Details
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Garden & Grade
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Weight (g)
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Invoice
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {uniqueBlendDetails.map((blend) => (
                                <tr
                                    key={`blend-${blend.id}`}
                                    className={`hover:bg-gray-50 transition-colors ${selectedItems.has(blend.id)
                                        ? 'bg-purple-50 border-l-4 border-purple-500'
                                        : ''
                                        } ${isBulkEditMode && selectedItems.has(blend.id) ? 'bg-blue-50' : ''}`}
                                >
                                    <td className="px-4 py-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedItems.has(blend.id)}
                                            onChange={() => handleSelectItem(blend.id)}
                                            className="h-8 px-3 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-gray-300 bg-white hover:bg-gray-100 font-medium"

                                        />
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <Package className="h-5 w-5 text-purple-500 mr-2" />
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    {blend.blendNo}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    ID: {blend.id}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                {blend.lotNo}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Standard: {blend.standard}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                Box: {blend.boxNo}
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900 mb-1">
                                                {blend.gardenMark}
                                            </div>
                                            {blend.grade ? (
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getGradeColor(blend.grade)}`}>
                                                    {blend.grade}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                                                    No Grade
                                                </span>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex items-center">
                                            <Edit className="h-4 w-4 text-blue-500 mr-2" />
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={(itemWeights[blend.id] !== undefined ? itemWeights[blend.id] : 100).toString()}
                                                onChange={(e) => {
                                                    const grams = parseFloat(e.target.value) || 0;
                                                    handleWeightChange(blend.id, grams);
                                                }}
                                                className={`w-20 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${isBulkEditMode && selectedItems.has(blend.id)
                                                    ? 'border-blue-300 bg-blue-50'
                                                    : 'border-gray-300'
                                                    }`}
                                                disabled={isBulkEditMode}
                                            />
                                            <span className="ml-1 text-xs text-gray-500">g</span>
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            Free bags: {blend.freeBags}
                                        </div>
                                    </td>

                                    <td className="px-4 py-4">
                                        {blend.invoiceNo ? (
                                            <div className="flex items-center">
                                                <Check className="h-4 w-4 text-green-500 mr-2" />
                                                <span className="text-sm text-gray-900">{blend.invoiceNo}</span>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400 italic">No invoice</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Enhanced Selection Summary */}
            {selectedItems.size > 0 && (
                <div className="mt-4 p-3 rounded-lg border bg-gray-50 border-gray-200">

                    <div className="flex items-center justify-between">
                        <div className={`text-sm font-medium ${isBulkEditMode ? 'text-blue-900' : 'text-purple-900'
                            }`}>
                            {selectedItems.size} item{selectedItems.size !== 1 ? 's' : ''} selected
                            {isBulkEditMode && ' - Ready for bulk edit'}
                        </div>
                        <div className={`text-sm ${isBulkEditMode ? 'text-blue-700' : 'text-purple-700'
                            }`}>
                            Total Weight: {totalWeight.toFixed(0)}g | Free Bags: {totalFreeBags}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BlendDetailsTable;
