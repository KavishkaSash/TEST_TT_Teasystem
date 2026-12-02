import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import * as xml2js from 'xml2js'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const { id } = params

  if (!id) {
    return NextResponse.json(
      { error: 'Tracking number is required' },
      { status: 400 },
    )
  }

  const DHL_USERNAME = process.env.DHL_USERNAME
  const DHL_PASSWORD = process.env.DHL_PASSWORD

  const soapEnvelope = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:trac="http://scxgxtt.phx-dc.dhl.com/glDHLExpressTrack/providers/services/trackShipment" xmlns:dhl="http://www.dhl.com" xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
  <soapenv:Header>
    <wsse:Security soapenv:mustUnderstand="1">
      <wsse:UsernameToken>
        <wsse:Username>${DHL_USERNAME}</wsse:Username>
        <wsse:Password Type="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-username-token-profile-1.0#PasswordText">${DHL_PASSWORD}</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soapenv:Header>
  <soapenv:Body>
    <trac:trackShipmentRequest>
      <trackingRequest>
        <dhl:TrackingRequest>
          <Request>
            <ServiceHeader>
              <MessageTime>${new Date().toISOString()}</MessageTime>
              <MessageReference>123456789123456789123456789123</MessageReference>
            </ServiceHeader>
          </Request>
          <AWBNumber>
            <ArrayOfAWBNumberItem>${id}</ArrayOfAWBNumberItem>
          </AWBNumber>
          <LevelOfDetails>LAST_CHECKPOINT_ONLY</LevelOfDetails>
          <PiecesEnabled>P</PiecesEnabled>
        </dhl:TrackingRequest>
      </trackingRequest>
    </trac:trackShipmentRequest>
  </soapenv:Body>
</soapenv:Envelope>`

  try {
    const { data } = await axios.post(
      'https://wsbexpress.dhl.com:443/gbl/glDHLExpressTrack',
      soapEnvelope,
      {
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          SOAPAction:
            'http://scxgxtt.phx-dc.dhl.com/glDHLExpressTrack/providers/services/trackShipment',
        },
        maxRedirects: 0,
      },
    )

    const result = await xml2js.parseStringPromise(data, {
      explicitArray: false,
    })

    // Try to extract tracking info (structure may vary)
    const trackingInfo =
      result['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.[
        'ser-root:trackShipmentRequestResponse'
      ]?.['trackingResponse']?.['ns:TrackingResponse']?.['AWBInfo']?.[
        'ArrayOfAWBInfoItem'
      ]
    const event =
      trackingInfo?.Pieces?.PieceInfo?.ArrayOfPieceInfoItem?.PieceEvent
        ?.ArrayOfPieceEventItem

    return NextResponse.json({
      trackingNumber: trackingInfo?.AWBNumber,
      eventDescription: event?.ServiceEvent?.Description,
      eventDate: event?.Date,
      eventTime: event?.Time,
      location: event?.ServiceArea?.Description,
      raw: result, // for debugging
    })
  } catch (error: any) {
    console.error(error?.response?.data || error.message)

    return NextResponse.json(
      {
        error: 'Failed to track shipment',
        details: error?.response?.data || error.message,
      },
      { status: 500 },
    )
  }
}
