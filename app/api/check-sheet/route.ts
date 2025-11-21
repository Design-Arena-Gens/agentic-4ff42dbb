import { NextRequest, NextResponse } from 'next/server'

interface Order {
  rowIndex: number
  customerName: string
  address: string
  phone: string
  deliveryCompany: string
  orderNumber: string
  isChecked: boolean
}

// Store processed orders in memory (in production, use a database)
const processedOrders = new Set<string>()

export async function POST(request: NextRequest) {
  try {
    const { spreadsheetId, sheetName, apiKey } = await request.json()

    if (!spreadsheetId || !apiKey) {
      return NextResponse.json(
        { error: 'Missing spreadsheet ID or API key' },
        { status: 400 }
      )
    }

    // Fetch data from Google Sheets
    const range = `${sheetName}!A:F`
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?key=${apiKey}`

    const response = await fetch(url)

    if (!response.ok) {
      const error = await response.text()
      return NextResponse.json(
        { error: `Failed to fetch sheet: ${error}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    const rows = data.values || []

    if (rows.length < 2) {
      return NextResponse.json({ newOrders: [] })
    }

    // Parse orders (assuming columns: Customer Name, Address, Phone, Delivery Company, Order Number, Status/Checkbox)
    const newOrders: Order[] = []

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i]

      // Check if the status column (column F, index 5) is checked
      // Assuming user puts 'x', 'yes', 'checked', or any value in yellow cell
      const isChecked = row[5] && row[5].toString().trim().toLowerCase() !== ''

      if (isChecked) {
        const orderKey = `${spreadsheetId}-${i}-${row[0]}-${row[4]}`

        // Only process if not already processed
        if (!processedOrders.has(orderKey)) {
          const order: Order = {
            rowIndex: i + 1,
            customerName: row[0] || 'Unknown',
            address: row[1] || '',
            phone: row[2] || '',
            deliveryCompany: row[3] || 'Default Delivery',
            orderNumber: row[4] || `ORDER-${i}`,
            isChecked: true
          }

          // Send to delivery company
          await sendToDeliveryCompany(order)

          newOrders.push(order)
          processedOrders.add(orderKey)
        }
      }
    }

    return NextResponse.json({ newOrders })

  } catch (error) {
    console.error('Error processing sheet:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

async function sendToDeliveryCompany(order: Order) {
  // In a real implementation, this would integrate with actual delivery company APIs
  // For now, we'll simulate sending the order

  console.log(`Sending order to ${order.deliveryCompany}:`, {
    customer: order.customerName,
    address: order.address,
    phone: order.phone,
    orderNumber: order.orderNumber
  })

  // Simulate API call to delivery company
  // Example integrations could include:
  // - FedEx API
  // - UPS API
  // - DHL API
  // - Local delivery services

  // For demonstration, we'll just log it
  // In production, you would do something like:
  /*
  const deliveryAPIs = {
    'FedEx': 'https://api.fedex.com/ship',
    'UPS': 'https://api.ups.com/shipment',
    'DHL': 'https://api.dhl.com/shipments',
  }

  const apiUrl = deliveryAPIs[order.deliveryCompany] || deliveryAPIs['FedEx']

  await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_DELIVERY_API_KEY'
    },
    body: JSON.stringify({
      recipient: {
        name: order.customerName,
        address: order.address,
        phone: order.phone
      },
      reference: order.orderNumber
    })
  })
  */

  return true
}
