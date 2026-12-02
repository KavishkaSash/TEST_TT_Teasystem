import { useCallback } from "react";
import useApiClient from "./useApiClient";
import { AxiosRequestConfig } from "axios";
import { extractDhlMessages } from "@/utils/dhlError";

interface CustomConfig extends AxiosRequestConfig {
    url: string
    errorMessage: string
}

export const useDhlApiMethods = () => {
    const apiClient = useApiClient();

    // Get DHL tracking information
    const getDhlRatesInfo = useCallback(
        async (data: any) => {
            const config: CustomConfig = {
                url: `/api/dhl/getRates`,
                errorMessage: "Error Getting Rates. Please try again.",
                method: "POST",
                data: data
            };
            try {
                const response = await apiClient(config);
                return response.data;
            } catch (error) {
                throw new Error(config.errorMessage);
            }
        },
        [apiClient]
    );

    const createShipment = useCallback(
        async (data: any) => {
            const config: CustomConfig = {
                url: `/api/dhl/create-shipment`,
                errorMessage: 'Error Sending Package. Please try again.',
                method: 'POST',
                data,
            };

            try {
                const response = await apiClient(config);
                const body = response?.data ?? {};

                // Even with 2xx, DHL may signal failure via success:false
                if (body?.success === false) {
                    const msgs = extractDhlMessages(body);
                    const err: any = new Error(msgs.length ? msgs.join(' | ') : config.errorMessage);
                    err.server = body;
                    err.status = 422;
                    throw err;
                }

                return body;
            } catch (err: any) {
                const body = err?.response?.data ?? err?.server ?? {};
                const msgs = extractDhlMessages(body);
                const finalMsg = msgs.length ? msgs.join(' | ') : config.errorMessage;

                const custom: any = new Error(finalMsg);
                custom.server = body;
                custom.status = err?.response?.status ?? err?.status ?? 500;
                throw custom;
            }
        },
        [apiClient]);
    const getDhlTrackingInfo = useCallback(
        async (trackingNumber: string) => {
            if (!trackingNumber || trackingNumber.trim() === '') {
                throw new Error('Tracking number is required')
            }

            const cleanTrackingNumber = trackingNumber.trim()

            // if (cleanTrackingNumber.length < 10) {
            //     throw new Error('DHL tracking numbers must be at least 10 characters long')
            // }
            const config: CustomConfig = {
                url: `/api/dhl/getTrackingInfo/${cleanTrackingNumber}`,
                errorMessage: "Error Getting Tracking Info. Please try again.",
                method: "GET"
            };
            try {
                const response = await apiClient(config);
                return response.data;
            } catch (error) {
                throw new Error(config.errorMessage);
            }
        }, [apiClient]);


    const getDhlShippingLabels = useCallback(
        async (shipmentId: string) => {
            if (!shipmentId || shipmentId.trim() === '') {
                throw new Error('Shipment ID is required')
            }

            const cleanShipmentId = shipmentId.trim()

            if (cleanShipmentId.length < 10) {
                throw new Error('DHL Shipment IDs must be at least 10 characters long')
            }
            const config: CustomConfig = {
                url: `/api/dhl/download-pdfs/${cleanShipmentId}`,
                errorMessage: "Error Downloading Shipping Labels. Please try again.",
                method: "GET",
                responseType: 'blob' // Important for handling binary data
            };
            try {
                const response = await apiClient(config);
                return response.data;
            } catch (error) {
                throw new Error(config.errorMessage);
            }
        }, [apiClient]
    );

    const createPickup = useCallback(
        async (data: any) => {
            const config: CustomConfig = {
                url: `/api/dhl/create-pickup`,
                errorMessage: 'Error Creating Pickup Request. Please try again.',
                method: 'POST',
                data,
            };

            try {
                const response = await apiClient(config);
                const body = response?.data ?? {};

                // Even with 2xx, DHL may signal failure via success:false
                if (body?.success === false) {
                    const msgs = extractDhlMessages(body);
                    const err: any = new Error(msgs.length ? msgs.join(' | ') : config.errorMessage);
                    err.server = body;
                    err.status = 422;
                    throw err;
                }

                return body;
            } catch (err: any) {
                const body = err?.response?.data ?? err?.server ?? {};
                const msgs = extractDhlMessages(body);
                const finalMsg = msgs.length ? msgs.join(' | ') : config.errorMessage;

                const custom: any = new Error(finalMsg);
                custom.server = body;
                custom.status = err?.response?.status ?? err?.status ?? 500;
                throw custom;
            }
        },
        [apiClient]
    );

    return { getDhlRatesInfo, createShipment, getDhlTrackingInfo, getDhlShippingLabels, createPickup };
};
