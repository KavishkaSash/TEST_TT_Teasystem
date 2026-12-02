import { useCallback } from "react";
import useApiClient from "./useApiClient";
import { AxiosRequestConfig } from "axios";

interface CustomConfig extends AxiosRequestConfig {
    url: string;
    errorMessage: string;
}

/**
 * Hook providing methods to interact with FedEx API endpoints
 * @returns Object containing FedEx API methods
 */
export const useFedexApiMethods = () => {
    const apiClient = useApiClient();

    /**
     * Get shipping rate estimates from FedEx
     * @param {any} data - Rate request data including package dimensions, weight, addresses
     * @returns {Promise<any>} Rate information response
     */
    const getFedexRatesInfo = useCallback(
        async (data: any) => {
            const config: CustomConfig = {
                url: `/api/fedex/getRates`,  // Fixed URL to use fedex instead of dhl
                errorMessage: "Error retrieving FedEx rates. Please try again.",
                method: "POST",
                data: data
            };

            try {
                console.log(`[${new Date().toISOString()}] Requesting FedEx rates for package:`,
                    data.packageType || 'Unknown package type');

                const response = await apiClient(config);

                console.log(`[${new Date().toISOString()}] Successfully retrieved FedEx rates`);
                return response.data;
            } catch (error: any) {
                console.error(`[${new Date().toISOString()}] FedEx rates error:`, error.message);
                throw new Error(config.errorMessage);
            }
        },
        [apiClient]
    );

    /**
     * Create and send a FedEx package shipment
     * @param {any} data - Shipment data including addresses, package info
     * @returns {Promise<any>} Shipment confirmation data
     */
    const sendFedexPackage = useCallback(
        async (data: any) => {
            const config: CustomConfig = {
                url: `/api/fedex/sendPackage`,  // Fixed URL to use fedex instead of dhl
                errorMessage: "Error creating FedEx shipment. Please try again.",
                method: "POST",
                data: data
            };

            try {
                console.log(`[${new Date().toISOString()}] Creating FedEx shipment for:`,
                    data.recipientName || 'Unknown recipient');

                const response = await apiClient(config);

                console.log(`[${new Date().toISOString()}] FedEx shipment created successfully`);
                return response.data;
            } catch (error: any) {
                console.error(`[${new Date().toISOString()}] FedEx shipment error:`, error.message);
                throw new Error(config.errorMessage);
            }
        },
        [apiClient]
    );

    /**
     * Get tracking information for a FedEx package
     * @param {string} trackingNumber - FedEx tracking number
     * @returns {Promise<any>} Tracking information
     */
    const getFedexTrackingInfo = useCallback(
        async (trackingNumber: string) => {
            // Input validation
            if (!trackingNumber || trackingNumber.trim() === '') {
                throw new Error('Tracking number is required');
            }

            const cleanTrackingNumber = trackingNumber.trim();

            // FedEx tracking numbers are typically 12 or 15 digits
            if (cleanTrackingNumber.length < 10) {
                throw new Error('FedEx tracking numbers must be at least 10 characters long');
            }

            const config: CustomConfig = {
                url: `/api/fedex/tracking/${cleanTrackingNumber}`,  // Fixed URL pattern
                errorMessage: "Error retrieving FedEx tracking information. Please try again.",
                method: "GET"  // Changed to GET since it's retrieving data
            };

            try {
                console.log(`[${new Date().toISOString()}] Requesting FedEx tracking for: ${cleanTrackingNumber}`);

                const response = await apiClient(config);

                console.log(`[${new Date().toISOString()}] Successfully retrieved FedEx tracking information`);
                return response.data;
            } catch (error: any) {
                console.error(`[${new Date().toISOString()}] FedEx tracking error:`, error.message);
                throw new Error(config.errorMessage);
            }
        },
        [apiClient]
    );

    /**
     * Create a new FedEx shipment
     * @param {any} shipmentData - Complete shipment data including sender, recipient, package info
     * @returns {Promise<any>} Shipment creation response with tracking number
     */
    const createFedexShipment = useCallback(
        async (shipmentData: any) => {
            console.log("Creating FedEx shipment with data:", shipmentData);
            // Add timestamps and user information
            const enhancedData = {
                ...shipmentData,

            };

            const config: CustomConfig = {
                url: `/api/fedex/createShipment`,
                errorMessage: "Error creating FedEx shipment. Please try again.",
                method: "POST",
                data: enhancedData
            };

            try {
                console.log(`[${new Date().toISOString()}] Creating FedEx shipment from ${shipmentData.requestedShipment?.shipper?.address?.postalCode || 'unknown'} to ${shipmentData.requestedShipment?.recipients?.[0]?.address?.postalCode || 'unknown'}`);

                const response = await apiClient(config);
                console.log("FedEx API Response:", response.data);

                // Ensure the response has the expected structure
                const responseData = {
                    success: response.data.success || true,
                    trackingNumber: response.data.trackingNumber,
                    shipmentId: response.data.shipmentId || response.data.trackingNumber,
                    downloadUrl: response.data.downloadUrl,
                    labelPdf: response.data.labelPdf,
                    invoicePdf: response.data.invoicePdf,
                    warnings: response.data.warnings || [],
                    data: response.data.data || response.data
                };

                console.log(`[${new Date().toISOString()}] FedEx shipment created successfully with tracking number: ${responseData.trackingNumber || 'unknown'}`);
                return responseData;
            } catch (error: any) {
                console.error(`[${new Date().toISOString()}] FedEx shipment creation error:`, error.message);
                throw new Error(config.errorMessage);
            }
        },
        [apiClient]
    );

    const scheduleFedexPickup = useCallback(
        async (pickupData: any) => {
            const config: CustomConfig = {
                url: `/api/fedex/schedule-pickup`,  // New endpoint for scheduling pickup
                errorMessage: "Error scheduling FedEx pickup. Please try again.",
                method: "POST",
                data: pickupData
            };

            try {
                console.log(`[${new Date().toISOString()}] Scheduling FedEx pickup for:`,
                    pickupData.address?.streetLines?.join(' ') || 'Unknown address');

                const response = await apiClient(config);

                console.log(`[${new Date().toISOString()}] FedEx pickup scheduled successfully`);
                return response.data;
            } catch (error: any) {
                console.error(`[${new Date().toISOString()}] FedEx pickup scheduling error:`, error.message);
                throw new Error(config.errorMessage);
            }
        },
        [apiClient]
    );

    return {
        getFedexRatesInfo,
        sendFedexPackage,
        getFedexTrackingInfo,
        scheduleFedexPickup,
        createFedexShipment
    };
};