import { PackageType, SampleData } from './types'

export const BASE_PACKAGE_TYPES: PackageType[] = [
    {
        id: "envelope",
        name: "Envelope",
        description: "Standard envelope",
        length: 25,
        width: 18,
        height: 1
    },
    {
        id: "large_envelope",
        name: "Large Envelope",
        description: "Large document envelope",
        length: 30,
        width: 20,
        height: 2
    },
    {
        id: "small_box",
        name: "Small Box",
        description: "Small package box",
        length: 20,
        width: 15,
        height: 10
    },
    {
        id: "medium_box",
        name: "Medium Box",
        description: "Medium package box",
        length: 30,
        width: 25,
        height: 15
    },
    {
        id: "large_box",
        name: "Large Box",
        description: "Large package box",
        length: 40,
        width: 30,
        height: 20
    },
    {
        id: "tea_sample_box",
        name: "Tea Sample Box",
        description: "Standard tea sample packaging",
        length: 20,
        width: 12,
        height: 8
    },
    {
        id: "custom",
        name: "Custom Dimensions",
        description: "Enter custom dimensions",
        length: 0,
        width: 0,
        height: 0
    }
]

// Function to create package types array with optional SampleData packaging type
export const createPackageTypes = (sampleData?: SampleData): PackageType[] => {
    const packageTypes = [...BASE_PACKAGE_TYPES]

    // Add SampleData packaging type if it exists and has valid data
    if (sampleData?.packaging_type) {
        const { packaging_type } = sampleData

        // Validate that required fields exist
        if (packaging_type.id &&
            packaging_type.name &&
            typeof packaging_type.length === 'number' &&
            typeof packaging_type.width === 'number' &&
            typeof packaging_type.height === 'number') {

            // Check if this package type doesn't already exist
            const existingIndex = packageTypes.findIndex(pkg => pkg.id === packaging_type.id)

            const samplePackageType: PackageType = {
                id: packaging_type.id,
                name: packaging_type.name,
                description: packaging_type.description || `Custom package type: ${packaging_type.name}`,
                length: packaging_type.length,
                width: packaging_type.width,
                height: packaging_type.height
            }

            if (existingIndex >= 0) {
                // Replace existing package type
                packageTypes[existingIndex] = samplePackageType
            } else {
                // Insert before "custom" option (which is always last)
                packageTypes.splice(-1, 0, samplePackageType)
            }
        }
    }

    return packageTypes
}