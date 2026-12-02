import axios from 'axios';
import * as xml2js from 'xml2js';

const DHL_USERNAME = process.env.DHL_USERNAME;
const DHL_PASSWORD = process.env.DHL_PASSWORD;
const DHL_ACCOUNT = process.env.DHL_ACCOUNT;
const DHL_SHIPMENT_ENDPOINT = process.env.DHL_CREATE_SHIPMENT_URL || '';

// Validate credentials
function validateCredentials() {
  if (!DHL_USERNAME || !DHL_PASSWORD || !DHL_ACCOUNT) {
    throw new Error('DHL credentials not configured properly');
  }
}

// Helper function to parse XML response
async function parseXmlResponse(xmlString: string) {
  const parser = new xml2js.Parser({ explicitArray: false, ignoreAttrs: false });
  try {
    return await parser.parseStringPromise(xmlString);
  } catch (error) {
    throw new Error(`XML parsing error: ${error}`);
  }
}

// Helper function to build export line items XML
function buildExportLineItems(items: any[]) {
  return items.map(item => `
                     <ExportLineItem>
                        <CommodityCode>${item.commodityCode}</CommodityCode>
                        <ExportReasonType>${item.exportReasonType}</ExportReasonType>
                        <ItemNumber>${item.itemNumber}</ItemNumber>
                        <Quantity>${item.quantity}</Quantity>
                        <QuantityUnitOfMeasurement>${item.quantityUnit}</QuantityUnitOfMeasurement>
                        <ItemDescription>${item.itemDescription}</ItemDescription>
                        <UnitPrice>${item.unitPrice}</UnitPrice>
                        <NetWeight>${item.netWeight}</NetWeight>
                        <GrossWeight>${item.grossWeight}</GrossWeight>
                        <ManufacturingCountryCode>${item.manufacturingCountryCode}</ManufacturingCountryCode>
                     </ExportLineItem>`).join('');
}

// Helper function to build address fields, omitting empty ones
function buildAddressFields(street1: string, street2?: string, street3?: string) {
  let addressFields = `<StreetLines>${street1}</StreetLines>`;
  if (street2 && street2.trim()) {
    addressFields += `\n                  <StreetLines2>${street2}</StreetLines2>`;
  }
  if (street3 && street3.trim()) {
    addressFields += `\n                  <StreetLines3>${street3}</StreetLines3>`;
  }
  return addressFields;
}

// Main function to create shipment
export async function createDhlShipment(requestData: any) {
  validateCredentials();

  // Use provided data without hardcoded defaults
  const requestWithDefaults = {
    shipperStreet1: requestData.shipperStreet1 || 'Address Line 1',
    recipientStreet1: requestData.recipientStreet1 || 'Address Line 1',
    shipperPersonName: requestData.shipperPersonName || 'Contact Name',
    recipientPersonName: requestData.recipientPersonName || 'Contact Name',
    shipperEmail: requestData.shipperEmail || 'test@example.com',
    recipientEmail: requestData.recipientEmail || 'test@example.com',
    recipientPostalCode: requestData.recipientPostalCode || '10000',
    ...requestData
  };

  // Build the SOAP envelope
  const soapEnvelope = buildShipmentSoapEnvelope(requestWithDefaults);

  try {
    // Make the SOAP request to DHL
    const response = await axios.post(DHL_SHIPMENT_ENDPOINT, soapEnvelope, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'SOAPAction': 'http://scxgxtt.phx-dc.dhl.com/euExpressRateBook/ShipmentMsgRequest'
      },
      timeout: 60000
    });

    // Parse and return the response
    const parsedResponse = await parseXmlResponse(response.data);
    return processDhlResponse(parsedResponse);
  } catch (error: any) {
    console.error('DHL API Error:', error);
    throw error;
  }
}

function buildShipmentSoapEnvelope(requestData: any) {
  const {
    // Shipper contact details
    shipperPersonName,
    shipperCompanyName,
    shipperPhoneNumber,
    shipperEmail,
    shipperMobilePhone,

    shipperStreet1,
    shipperStreet2,
    shipperStreet3,
    shipperCity,
    shipperStateCode,
    shipperPostalCode,
    shipperCountryCode,

    // Recipient contact details
    recipientPersonName,
    recipientCompanyName,
    recipientPhoneNumber,
    recipientEmail,
    recipientMobilePhone,

    // Recipient address
    recipientStreet1,
    recipientStreet2,
    recipientStreet3,
    recipientCity,
    recipientStateCode,
    recipientPostalCode,
    recipientCountryCode,

    // Package details
    weight,
    length,
    width,
    height,
    customerReference,

    // Shipment options
    dropOffType = 'REGULAR_PICKUP',
    serviceType = 'P',
    shippingPaymentType = 'S',
    billingAccountNumber = DHL_ACCOUNT,
    specialServiceType = 'WY',
    currency = 'USD',
    unitOfMeasurement = 'SI',
    shipmentReference = 'Ship Reference 1',
    labelType = 'PDF',
    labelTemplate = 'ECOM26_84_001',
    archiveLabelTemplate = 'ARCH_8x4',
    customsInvoiceTemplate = 'COMMERCIAL_INVOICE_03',
    paperlessTradeEnabled = 'true',
    printerDPI = '200',
    requestWaybillDocument = 'Y',
    hideAccountInWaybill = 'N',
    waybillDocumentCopies = '1',
    requestDHLCustomsInvoice = 'Y',
    customsInvoiceLanguage = 'eng',
    customsInvoiceType = 'COMMERCIAL_INVOICE',

    // International details
    commoditiesDescription = 'Commodities Description',
    customsValue = 100,
    content = 'NON_DOCUMENTS',
    paymentInfo = 'DAP',
    invoiceDate = new Date().toISOString().split('T')[0],
    invoiceNumber,
    signatureName = '',
    signatureTitle = '',
    packageMarks = '',
    recipientReference = '',
    remarkDescription = '',

    // Export line items (array)
    exportLineItems = [],

    shipTimestamp = new Date().toISOString().replace(/\.\d{3}Z$/, 'GMT+08:00')
  } = requestData;

  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ship="http://scxgxtt.phx-dc.dhl.com/euExpressRateBook/ShipmentMsgRequest">
  <soapenv:Header>
    <wsse:Security xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd" soapenv:mustUnderstand="1">
      <wsse:UsernameToken>
        <wsse:Username>${DHL_USERNAME}</wsse:Username>
        <wsse:Password Type="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-username-token-profile-1.0#PasswordText">B!1xV!7vL!6aQ#4p</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soapenv:Header>
  <soapenv:Body>
    <ship:ShipmentRequest>
      <RequestedShipment>
        <ShipmentInfo>
          <DropOffType>${dropOffType}</DropOffType>
          <ServiceType>${serviceType}</ServiceType>
          <Billing>
            <ShipperAccountNumber>${DHL_ACCOUNT}</ShipperAccountNumber>
            <ShippingPaymentType>${shippingPaymentType}</ShippingPaymentType>
            <BillingAccountNumber>${billingAccountNumber}</BillingAccountNumber>
          </Billing>
          <SpecialServices>
            <Service>
              <ServiceType>${specialServiceType}</ServiceType>
            </Service>
          </SpecialServices>
          <Currency>${currency}</Currency>
          <UnitOfMeasurement>${unitOfMeasurement}</UnitOfMeasurement>
          <ShipmentReferences>
            <ShipmentReference>
              <ShipmentReference>${shipmentReference}</ShipmentReference>
            </ShipmentReference>
          </ShipmentReferences>
          <LabelType>${labelType}</LabelType>
          <LabelTemplate>${labelTemplate}</LabelTemplate>
          <ArchiveLabelTemplate>${archiveLabelTemplate}</ArchiveLabelTemplate>
          <CustomsInvoiceTemplate>${customsInvoiceTemplate}</CustomsInvoiceTemplate>
          <PaperlessTradeEnabled>${paperlessTradeEnabled}</PaperlessTradeEnabled>
          <LabelOptions>
            <PrinterDPI>${printerDPI}</PrinterDPI>
            <RequestWaybillDocument>${requestWaybillDocument}</RequestWaybillDocument>
            <HideAccountInWaybillDocument>${hideAccountInWaybill}</HideAccountInWaybillDocument>
            <NumberOfWaybillDocumentCopies>${waybillDocumentCopies}</NumberOfWaybillDocumentCopies>
            <RequestDHLCustomsInvoice>${requestDHLCustomsInvoice}</RequestDHLCustomsInvoice>
            <DHLCustomsInvoiceLanguageCode>${customsInvoiceLanguage}</DHLCustomsInvoiceLanguageCode>
            <DHLCustomsInvoiceType>${customsInvoiceType}</DHLCustomsInvoiceType>
          </LabelOptions>
        </ShipmentInfo>
        <ShipTimestamp>${shipTimestamp}</ShipTimestamp>
        <PaymentInfo>${paymentInfo}</PaymentInfo>
        <InternationalDetail>
          <Commodities>
            <Description>${commoditiesDescription}</Description>
            <CustomsValue>${customsValue}</CustomsValue>
          </Commodities>
          <Content>${content}</Content>
          <ExportDeclaration>
            <ExportLineItems>${buildExportLineItems(exportLineItems)}
            </ExportLineItems>
            <InvoiceDate>${invoiceDate}</InvoiceDate>
            <InvoiceNumber>${invoiceNumber}</InvoiceNumber>
            <InvoiceSignatureDetails>
              <SignatureName>${signatureName}</SignatureName>
              <SignatureTitle>${signatureTitle}</SignatureTitle>
            </InvoiceSignatureDetails>
            <PackageMarks>${packageMarks}</PackageMarks>
            <PayerGSTVAT></PayerGSTVAT>
            <RecipientReference>${recipientReference}</RecipientReference>
            <Remarks>
              <Remark>
                <RemarkDescription>${remarkDescription}</RemarkDescription>
              </Remark>
            </Remarks>
          </ExportDeclaration>
        </InternationalDetail>
        <Ship>
          <Shipper>
            <Contact>
              <PersonName>${shipperPersonName}</PersonName>
              <CompanyName>${shipperCompanyName}</CompanyName>
              <PhoneNumber>${shipperPhoneNumber}</PhoneNumber>
              <EmailAddress>${shipperEmail}</EmailAddress>
              <MobilePhoneNumber>${shipperMobilePhone}</MobilePhoneNumber>
            </Contact>
            <Address>
              ${buildAddressFields(shipperStreet1, shipperStreet2, shipperStreet3)}
              <City>${shipperCity}</City>${shipperStateCode && shipperStateCode.trim() ? `\n              <StateOrProvinceCode>${shipperStateCode}</StateOrProvinceCode>` : ''}
              <PostalCode>${shipperPostalCode}</PostalCode>
              <CountryCode>${shipperCountryCode}</CountryCode>
            </Address>
          </Shipper>
          <Recipient>
            <Contact>
              <PersonName>${recipientPersonName}</PersonName>
              <CompanyName>${recipientCompanyName}</CompanyName>
              <PhoneNumber>${recipientPhoneNumber}</PhoneNumber>
              <EmailAddress>${recipientEmail}</EmailAddress>
              <MobilePhoneNumber>${recipientMobilePhone}</MobilePhoneNumber>
            </Contact>
            <Address>
              ${buildAddressFields(recipientStreet1, recipientStreet2, recipientStreet3)}
              <City>${recipientCity}</City>${recipientStateCode && recipientStateCode.trim() ? `\n              <StateOrProvinceCode>${recipientStateCode}</StateOrProvinceCode>` : ''}
              <PostalCode>${recipientPostalCode}</PostalCode>
              <CountryCode>${recipientCountryCode}</CountryCode>
            </Address>
          </Recipient>
        </Ship>
        <Packages>
          <RequestedPackages number="1">
            <Weight>${weight}</Weight>
            <Dimensions>
              <Length>${length}</Length>
              <Width>${width}</Width>
              <Height>${height}</Height>
            </Dimensions>
            <CustomerReferences>${customerReference}</CustomerReferences>
          </RequestedPackages>
        </Packages>
      </RequestedShipment>
    </ship:ShipmentRequest>
  </soapenv:Body>
</soapenv:Envelope>`;
}

function processDhlResponse(parsedResponse: any) {
  // Check if the response has the expected structure
  if (!parsedResponse ||
    !parsedResponse['SOAP-ENV:Envelope'] ||
    !parsedResponse['SOAP-ENV:Envelope']['SOAP-ENV:Body']) {

    console.error('Invalid response structure:', parsedResponse);
    return {
      success: false,
      message: 'Invalid DHL API response structure',
      shipmentId: null,
      trackingNumber: null,
      downloadUrl: null,
      notification: {
        code: null,
        message: 'The response from DHL does not have the expected format'
      },
      data: parsedResponse
    };
  }

  const body = parsedResponse['SOAP-ENV:Envelope']['SOAP-ENV:Body'];

  // Check if it's a fault response
  if (body['SOAP-ENV:Fault']) {
    const fault = body['SOAP-ENV:Fault'];
    console.error('SOAP Fault received:', fault);

    return {
      success: false,
      message: 'SOAP Fault received from DHL',
      shipmentId: null,
      trackingNumber: null,
      downloadUrl: null,
      notification: {
        code: fault.faultcode,
        message: fault.faultstring
      },
      data: parsedResponse
    };
  }

  // Check for shipment response
  if (!body['shipresp:ShipmentResponse']) {
    console.error('No ShipmentResponse found in body:', body);

    return {
      success: false,
      message: 'ShipmentResponse not found in DHL API response',
      shipmentId: null,
      trackingNumber: null,
      downloadUrl: null,
      notification: {
        code: null,
        message: 'Unexpected DHL response format'
      },
      data: parsedResponse
    };
  }

  const shipmentResponse = body['shipresp:ShipmentResponse'];

  // Check for notification
  if (!shipmentResponse.Notification) {
    console.error('No Notification found in ShipmentResponse:', shipmentResponse);

    return {
      success: false,
      message: 'Notification not found in ShipmentResponse',
      shipmentId: null,
      trackingNumber: null,
      downloadUrl: null,
      notification: {
        code: null,
        message: 'Invalid DHL response'
      },
      data: parsedResponse
    };
  }

  const notification = shipmentResponse.Notification;

  // Handle array of notifications (sometimes DHL returns multiple notifications)
  let isSuccess = false;
  let notificationCode = null;
  let notificationMessage = null;

  if (Array.isArray(notification)) {
    // If multiple notifications, check if any indicate success
    const successNotification = notification.find(n => n && n.$ && n.$.code === '0');
    isSuccess = !!successNotification;
    notificationCode = notification[0] && notification[0].$ ? notification[0].$.code : null;
    notificationMessage = notification[0] ? notification[0]._ : null;
  } else if (notification && notification.$) {
    isSuccess = notification.$.code === '0';
    notificationCode = notification.$.code;
    notificationMessage = notification._;
  } else {
    console.error('Unexpected notification format:', notification);
    return {
      success: false,
      message: 'Invalid notification format',
      shipmentId: null,
      trackingNumber: null,
      downloadUrl: null,
      notification: {
        code: null,
        message: 'Notification does not have expected structure'
      },
      data: parsedResponse
    };
  }

  let shipmentId = null;
  let trackingNumber = null;

  if (isSuccess) {
    // Extract tracking information
    if (shipmentResponse.PackagesResult?.PackageResult?.TrackingNumber) {
      trackingNumber = shipmentResponse.PackagesResult.PackageResult.TrackingNumber;
    }

    if (shipmentResponse.ShipmentIdentificationNumber) {
      shipmentId = shipmentResponse.ShipmentIdentificationNumber;
    }
  }

  // Return simplified response matching Node.js format
  return {
    success: isSuccess,
    message: isSuccess ? 'Shipment created successfully' : 'Shipment creation failed',
    shipmentId,
    trackingNumber,
    downloadUrl: isSuccess && shipmentId ? `/api/dhl/download-pdfs/${shipmentId}` : null,
    notification: {
      code: notificationCode,
      message: notificationMessage
    },
    data: parsedResponse,
    // Extract PDF data if available
    labelPdf: isSuccess ? extractLabelPdf(parsedResponse) : null,
    invoicePdf: isSuccess ? extractInvoicePdf(parsedResponse) : null
  };
}

// Extract shipping label PDF from DHL response
function extractLabelPdf(parsedResponse: any): string | null {
  try {
    console.log('Extracting label PDF from parsed response...');

    // Method 1: Try direct SOAP structure navigation
    const soapBody = parsedResponse?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body'];
    const shipmentResponse = soapBody?.['shipresp:ShipmentResponse'];

    if (shipmentResponse?.LabelImage?.GraphicImage) {
      console.log('Found label PDF in ShipmentResponse.LabelImage.GraphicImage');
      return shipmentResponse.LabelImage.GraphicImage;
    }

    // Method 2: Try direct access to parsedResponse
    if (parsedResponse?.LabelImage?.GraphicImage) {
      console.log('Found label PDF in parsedResponse.LabelImage.GraphicImage');
      return parsedResponse.LabelImage.GraphicImage;
    }

    // Method 3: Try searching the entire response structure recursively
    const found = findInObject(parsedResponse, 'GraphicImage');
    if (found) {
      console.log('Found GraphicImage via recursive search');
      return found;
    }

    // Log structure for debugging
    console.log('ParsedResponse type:', typeof parsedResponse);
    console.log('ParsedResponse keys:', Object.keys(parsedResponse || {}));

    if (soapBody) {
      console.log('SOAP Body keys:', Object.keys(soapBody));
      if (shipmentResponse) {
        console.log('ShipmentResponse keys:', Object.keys(shipmentResponse));
      }
    }

    return null;
  } catch (error) {
    console.error('Error extracting label PDF:', error);
    return null;
  }
}

// Extract commercial invoice PDF from DHL response
function extractInvoicePdf(parsedResponse: any): string | null {
  try {
    console.log('Extracting invoice PDF from parsed response...');

    // Method 1: Try direct SOAP structure navigation
    const soapBody = parsedResponse?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body'];
    const shipmentResponse = soapBody?.['shipresp:ShipmentResponse'];

    if (shipmentResponse?.Documents?.Document?.DocumentImage) {
      console.log('Found invoice PDF in ShipmentResponse.Documents.Document.DocumentImage');
      return shipmentResponse.Documents.Document.DocumentImage;
    }

    // Method 2: Try direct access to parsedResponse
    if (parsedResponse?.Documents?.Document?.DocumentImage) {
      console.log('Found invoice PDF in parsedResponse.Documents.Document.DocumentImage');
      return parsedResponse.Documents.Document.DocumentImage;
    }

    // Method 3: Try searching the entire response structure recursively
    const found = findInObject(parsedResponse, 'DocumentImage');
    if (found) {
      console.log('Found DocumentImage via recursive search');
      return found;
    }

    // Log structure for debugging
    if (shipmentResponse?.Documents) {
      console.log('Documents structure:', shipmentResponse.Documents);
    }

    return null;
  } catch (error) {
    console.error('Error extracting invoice PDF:', error);
    return null;
  }
}

// Helper function to recursively search for a key in an object
function findInObject(obj: any, targetKey: string): string | null {
  if (!obj || typeof obj !== 'object') return null;

  if (obj[targetKey] && typeof obj[targetKey] === 'string') {
    return obj[targetKey];
  }

  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const result = findInObject(obj[key], targetKey);
      if (result) return result;
    }
  }

  return null;
}

// Convert base64 PDF data to buffer and return as response
export function createPdfResponse(base64Data: string, filename: string) {
  if (!base64Data) {
    throw new Error('No PDF data provided');
  }

  try {
    // Convert base64 to buffer
    const pdfBuffer = Buffer.from(base64Data, 'base64');

    return {
      buffer: pdfBuffer,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pdfBuffer.length.toString(),
      }
    };
  } catch (error) {
    throw new Error(`Failed to process PDF data: ${error}`);
  }
}

// DHL Pickup Request function
export async function createDhlPickup(pickupData: any) {
  validateCredentials();

  const {
    pickupTimestamp,
    pickupLocationCloseTime,
    specialPickupInstruction,
    pickupLocation,
    numberOfPieces,
    description,
    shipper,
    pickup,
    recipient,
    weight,
    dimensions,
    customerReferences
  } = pickupData;

  console.log('Creating DHL pickup with data:', pickupData);

  // Format pickup timestamp to DHL expected format
  let formattedPickupTimestamp = pickupTimestamp;
  if (pickupTimestamp) {
    try {
      // Handle different input formats from UI
      let date;
      if (pickupTimestamp.includes('GMT')) {
        // Format like "2025-10-11T06:21:00 GMT+05:30"
        const timestampWithoutTimezone = pickupTimestamp.split(' ')[0]; // "2025-10-11T06:21:00"
        date = new Date(timestampWithoutTimezone);
        // Format as DHL expects: YYYY-MM-DDTHH:MM:SS GMT+01:00
        const isoString = date.toISOString().slice(0, 19); // Remove milliseconds and Z
        formattedPickupTimestamp = `${isoString} GMT+01:00`;
      } else {
        // Standard ISO format
        date = new Date(pickupTimestamp);
        const isoString = date.toISOString().slice(0, 19);
        formattedPickupTimestamp = `${isoString} GMT+01:00`;
      }

      console.log('Timestamp formatting:', {
        original: pickupTimestamp,
        parsed: date.toISOString(),
        formatted: formattedPickupTimestamp
      });
    } catch (error) {
      console.warn('Failed to format pickup timestamp:', error);
      // Fallback to original if parsing fails
      formattedPickupTimestamp = pickupTimestamp;
    }
  }

  const soapEnvelope = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ns0="http://scxgxtt.phx-dc.dhl.com/euExpressRateBook/PickUpRequest">
   <soapenv:Header>
    <wsse:Security xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd" soapenv:mustUnderstand="1">
      <wsse:UsernameToken>
        <wsse:Username>${DHL_USERNAME}</wsse:Username>
        <wsse:Password Type="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-username-token-profile-1.0#PasswordText">B!1xV!7vL!6aQ#4p</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soapenv:Header>
   <soapenv:Body>
      <ns0:PickUpRequest>
         <PickUpShipment>
            <ShipmentInfo>
               <ServiceType>U</ServiceType>
               <Billing>
                  <ShipperAccountNumber>${DHL_ACCOUNT}</ShipperAccountNumber>
                  <ShippingPaymentType>S</ShippingPaymentType>
                  <BillingAccountNumber>${DHL_ACCOUNT}</BillingAccountNumber>
               </Billing>
               <UnitOfMeasurement>SI</UnitOfMeasurement>
            </ShipmentInfo>
            <PickupTimestamp>${formattedPickupTimestamp}</PickupTimestamp>
            <PickupLocationCloseTime>${pickupLocationCloseTime}</PickupLocationCloseTime>
            <SpecialPickupInstruction>${specialPickupInstruction}</SpecialPickupInstruction>
            <PickupLocation>${pickupLocation}</PickupLocation>
            <InternationalDetail>
               <Commodities>
                  <NumberOfPieces>${numberOfPieces}</NumberOfPieces>
                  <Description>${description}</Description>
               </Commodities>
            </InternationalDetail>
            <Ship>
               <Shipper>
                  <Contact>
                     <PersonName>${shipper.contact.personName}</PersonName>
                     <CompanyName>${shipper.contact.companyName}</CompanyName>
                     <PhoneNumber>${shipper.contact.phoneNumber}</PhoneNumber>
                     <EmailAddress>${shipper.contact.emailAddress}</EmailAddress>
                  </Contact>
                  <Address>
                     <StreetLines>${pickup.address.streetLines}</StreetLines>
                     ${pickup.address.streetLines2 ? `<StreetLines2>${pickup.address.streetLines2}</StreetLines2>` : ''}
                     ${pickup.address.streetLines3 ? `<StreetLines3>${pickup.address.streetLines3}</StreetLines3>` : ''}
                     <City>${pickup.address.city}</City>
                     <PostalCode>${pickup.address.postalCode}</PostalCode>
                     <CountryCode>${pickup.address.countryCode}</CountryCode>
                  </Address>
               </Shipper>
               <Pickup>
                  <Contact>
                     <PersonName>${pickup.contact.personName}</PersonName>
                     <CompanyName>${pickup.contact.companyName}</CompanyName>
                     <PhoneNumber>${pickup.contact.phoneNumber}</PhoneNumber>
                     <EmailAddress>${pickup.contact.emailAddress}</EmailAddress>
                  </Contact>
                  <Address>
                     <StreetLines>${pickup.address.streetLines}</StreetLines>
                     ${pickup.address.streetLines2 ? `<StreetLines2>${pickup.address.streetLines2}</StreetLines2>` : ''}
                     ${pickup.address.streetLines3 ? `<StreetLines3>${pickup.address.streetLines3}</StreetLines3>` : ''}
                     <City>${pickup.address.city}</City>
                     <PostalCode>${pickup.address.postalCode || ''}</PostalCode>
                     <CountryCode>${pickup.address.countryCode}</CountryCode>
                  </Address>
               </Pickup>
               <Recipient>
                  <Contact>
                     <PersonName>${recipient.contact.personName}</PersonName>
                     <CompanyName>${recipient.contact.companyName}</CompanyName>
                     <PhoneNumber>${recipient.contact.phoneNumber}</PhoneNumber>
                     <EmailAddress>${recipient.contact.emailAddress}</EmailAddress>
                  </Contact>
                  <Address>
                     <StreetLines>${recipient.address.streetLines}</StreetLines>
                     ${recipient.address.streetLines2 ? `<StreetLines2>${recipient.address.streetLines2}</StreetLines2>` : ''}
                     ${recipient.address.streetLines3 ? `<StreetLines3>${recipient.address.streetLines3}</StreetLines3>` : ''}
                     <City>${recipient.address.city}</City>
                     <PostalCode>${recipient.address.postalCode}</PostalCode>
                     <CountryCode>${recipient.address.countryCode}</CountryCode>
                  </Address>
               </Recipient>
            </Ship>
            <Packages>
               <RequestedPackages number="1">
                  <Weight>${weight}</Weight>
                  <Dimensions>
                     <Length>${dimensions.length}</Length>
                     <Width>${dimensions.width}</Width>
                     <Height>${dimensions.height}</Height>
                  </Dimensions>
                  <CustomerReferences>${customerReferences}</CustomerReferences>
               </RequestedPackages>
            </Packages>
         </PickUpShipment>
      </ns0:PickUpRequest>
   </soapenv:Body>
</soapenv:Envelope>`;

  try {
    // Use the specific pickup endpoint
    const pickupEndpoint = 'https://wsbexpress.dhl.com/sndpt/requestPickup';

    console.log('DHL Pickup Request:', {
      endpoint: pickupEndpoint,
      username: DHL_USERNAME,
      account: DHL_ACCOUNT,
      hasPassword: !!DHL_PASSWORD,
      usernameLength: DHL_USERNAME?.length,
      accountLength: DHL_ACCOUNT?.length
    });

    // Log key pickup data
    console.log('Pickup Data:', {
      originalTimestamp: pickupTimestamp,
      formattedTimestamp: formattedPickupTimestamp,
      closeTime: pickupLocationCloseTime,
      shipper: shipper?.contact?.personName,
      pickup: pickup?.contact?.personName,
      recipient: recipient?.contact?.personName
    });

    console.log('=== DHL PICKUP REQUEST DETAILS ===');
    console.log('Endpoint:', pickupEndpoint);
    console.log('Headers:', {
      'Content-Type': 'text/xml; charset=utf-8',
      'SOAPAction': 'http://scxgxtt.phx-dc.dhl.com/euExpressRateBook/PickUpRequest',
      'Authorization': `Basic ${Buffer.from(`${DHL_USERNAME}:${DHL_PASSWORD}`).toString('base64')}`
    });
    console.log('=== COMPLETE SOAP ENVELOPE ===');
    console.log(soapEnvelope);
    console.log('=== END SOAP ENVELOPE ===');
    console.log('HTTP Auth:', {
      username: DHL_USERNAME,
      passwordLength: DHL_PASSWORD?.length
    });

    const response = await axios.post(
      pickupEndpoint,
      soapEnvelope,
      {
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': 'http://scxgxtt.phx-dc.dhl.com/euExpressRateBook/PickUpRequest',
          'Authorization': `Basic ${Buffer.from(`${DHL_USERNAME}:${DHL_PASSWORD}`).toString('base64')}`
        },
        auth: {
          username: DHL_USERNAME!,
          password: DHL_PASSWORD!
        },
        timeout: 60000
      }
    );

    const parsedResponse = await parseXmlResponse(response.data);

    // Check for DHL validation errors even in successful responses
    const pickupResponse = parsedResponse?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.['pickupresp:PickUpResponse'];
    if (pickupResponse?.Notification) {
      const notifications = Array.isArray(pickupResponse.Notification)
        ? pickupResponse.Notification
        : [pickupResponse.Notification];

      // Check for error notifications
      const errorNotifications = notifications.filter((n: any) => {
        const code = n?.$?.code;
        return code && code !== '0' && code !== '200' && !code.startsWith('1'); // Success codes typically start with 1
      });

      if (errorNotifications.length > 0) {
        const errorMessages = errorNotifications.map((n: any) =>
          `Code ${n?.$?.code}: ${n?.Message}`
        ).join('; ');

        return {
          success: false,
          error: `DHL Pickup Error - ${errorMessages}`,
          data: parsedResponse,
          rawResponse: response.data
        };
      }
    }

    // Extract dispatch confirmation number from successful pickup response
    let dispatchConfirmationNumber;
    try {
      dispatchConfirmationNumber = parsedResponse?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.['pickupresp:PickUpResponse']?.['DispatchConfirmationNumber'];
      if (!dispatchConfirmationNumber) {
        // Try alternate path in case of different structure
        dispatchConfirmationNumber = parsedResponse?.['DispatchConfirmationNumber'];
      }
    } catch (e) {
      console.warn('Could not extract dispatch confirmation number:', e);
    }

    return {
      success: true,
      data: parsedResponse,
      dispatchConfirmationNumber,
      rawResponse: response.data
    };
  } catch (error: any) {
    console.error('DHL Pickup Error:', error.response?.data || error.message);

    let parsedError;
    let errorMessage = 'Failed to create DHL pickup request';

    if (error.response?.data) {
      try {
        parsedError = await parseXmlResponse(error.response.data);

        // Extract more specific error information
        const soapFault = parsedError?.['env:Envelope']?.['env:Body']?.['env:Fault'];
        if (soapFault) {
          const faultString = soapFault.faultstring || '';
          const faultDetail = soapFault.detail;

          if (faultDetail?.['$']?.['fault:type'] === 'Unauthorized') {
            errorMessage = 'DHL Pickup Service: Unauthorized access. Please check credentials and account permissions for pickup services.';
          } else if (faultString) {
            errorMessage = `DHL Pickup Service Error: ${faultString}`;
          }
        }
      } catch (parseError) {
        parsedError = { rawError: error.response.data };
      }
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      errorMessage = 'DHL Pickup Service: Unable to connect to DHL servers. Please check network connection and endpoint configuration.';
    } else if (error.code === 'ETIMEDOUT') {
      errorMessage = 'DHL Pickup Service: Request timeout. The service may be temporarily unavailable.';
    }

    return {
      success: false,
      error: errorMessage,
      data: parsedError,
      rawResponse: error.response?.data
    };
  }
}
