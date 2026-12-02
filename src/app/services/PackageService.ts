export interface IPackageType {
    id: string
    name: string
    description: string
    length: number
    width: number
    height: number
}

export interface IPackageDimensions {
    length: number
    width: number
    height: number
}

export class PackageService {
    private static readonly PACKAGE_TYPES: IPackageType[] = [
        {
            id: "small_envelope",
            name: "Small Envelope",
            description: "Document envelope (A4 size)",
            length: 23,
            width: 16,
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
            length: 15,
            width: 10,
            height: 5
        },
        {
            id: "medium_box",
            name: "Medium Box",
            description: "Medium package box",
            length: 25,
            width: 15,
            height: 10
        },
        {
            id: "large_box",
            name: "Large Box",
            description: "Large package box",
            length: 35,
            width: 25,
            height: 15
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

    static getPackageTypes(): IPackageType[] {
        return [...this.PACKAGE_TYPES]
    }

    static getPackageTypeById(id: string): IPackageType | undefined {
        return this.PACKAGE_TYPES.find(pkg => pkg.id === id)
    }

    static validateDimensions(dimensions: IPackageDimensions): boolean {
        return dimensions.length > 0 && dimensions.width > 0 && dimensions.height > 0
    }

    static calculateWeight(sampleLines: any[]): number {
        return sampleLines.reduce((total, line) => total + (line.quantity || 0), 0) / 1000 // Convert grams to kg
    }
}