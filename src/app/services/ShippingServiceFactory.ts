// import { IShippingProvider } from '@/interfaces/IShippingProvider'
// import { DhlShippingProvider } from './shipping/DhlShippingProvider'
// import { FedexShippingProvider } from './shipping/FedexShippingProvider'
// import { useDhlApiMethods } from '@/hooks/useDhlApiMethods'
// import { useFedexApiMethods } from '@/hooks/useFedexApiMethods'

// export class ShippingServiceFactory {
//     private static providers: Map<string, IShippingProvider> = new Map()

//     static getProvider(providerName: string): IShippingProvider {
//         const normalizedName = providerName.toLowerCase()

//         if (!this.providers.has(normalizedName)) {
//             this.providers.set(normalizedName, this.createProvider(normalizedName))
//         }

//         return this.providers.get(normalizedName)!
//     }

//     static getSupportedProviders(): string[] {
//         return ['dhl', 'fedex']
//     }

//     private static createProvider(providerName: string): IShippingProvider {
//         switch (providerName) {
//             case 'dhl':
//                 return new DhlShippingProvider(useDhlApiMethods())
//             case 'fedex':
//                 return new FedexShippingProvider(useFedexApiMethods())
//             default:
//                 throw new Error(`Unsupported shipping provider: ${providerName}`)
//         }
//     }
// }