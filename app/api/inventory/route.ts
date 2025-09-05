import { type NextRequest, NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    message: "Inventory API endpoint - use client-side data store for this demo",
    timestamp: new Date().toISOString(),
  })
}

export async function POST(request: NextRequest) {
  try {
    const inventoryData = await request.json()

    // Validate required fields
    const requiredFields = ["product", "code", "supplier", "unitCost", "initialQuantity"]
    for (const field of requiredFields) {
      if (!inventoryData[field]) {
        return NextResponse.json({ error: `Campo requerido: ${field}` }, { status: 400 })
      }
    }

    const item = {
      id: Date.now().toString(),
      product: inventoryData.product,
      code: inventoryData.code,
      initialQuantity: Number.parseInt(inventoryData.initialQuantity),
      entries: 0,
      exits: 0,
      currentQuantity: Number.parseInt(inventoryData.initialQuantity),
      supplier: inventoryData.supplier,
      unitCost: Number.parseFloat(inventoryData.unitCost),
      totalValue: Number.parseInt(inventoryData.initialQuantity) * Number.parseFloat(inventoryData.unitCost),
    }

    return NextResponse.json({
      success: true,
      item,
      message: "Producto agregado al inventario",
    })
  } catch (error) {
    return NextResponse.json({ error: "Error al procesar el producto" }, { status: 500 })
  }
}
