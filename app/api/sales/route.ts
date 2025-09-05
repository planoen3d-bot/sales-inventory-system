import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  // In a real application, this would fetch from a database
  return NextResponse.json({
    message: "Sales API endpoint - use client-side data store for this demo",
    timestamp: new Date().toISOString(),
  })
}

export async function POST(request: NextRequest) {
  try {
    const saleData = await request.json()

    // Validate required fields
    const requiredFields = ["product", "quantity", "unitPrice", "paymentMethod"]
    for (const field of requiredFields) {
      if (!saleData[field]) {
        return NextResponse.json({ error: `Campo requerido: ${field}` }, { status: 400 })
      }
    }

    // Calculate total
    const total = saleData.quantity * saleData.unitPrice

    const sale = {
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      product: saleData.product,
      quantity: Number.parseInt(saleData.quantity),
      unitPrice: Number.parseFloat(saleData.unitPrice),
      total,
      paymentMethod: saleData.paymentMethod,
    }

    return NextResponse.json({
      success: true,
      sale,
      message: "Venta registrada correctamente",
    })
  } catch (error) {
    return NextResponse.json({ error: "Error al procesar la venta" }, { status: 500 })
  }
}
