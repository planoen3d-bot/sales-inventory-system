"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Package, TrendingUp, DollarSign, ShoppingCart, Plus } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DataManagement } from "@/components/data-management"
import { dataStore, type Sale, type InventoryItem } from "@/lib/data-store"
import { useToast } from "@/hooks/use-toast"

export default function SalesInventorySystem() {
  const [sales, setSales] = useState<Sale[]>([])
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const { toast } = useToast()

  const [newSale, setNewSale] = useState({
    product: "",
    quantity: "",
    unitPrice: "",
    paymentMethod: "",
  })

  const [newInventoryItem, setNewInventoryItem] = useState({
    product: "",
    code: "",
    supplier: "",
    unitCost: "",
    initialQuantity: "",
  })

  useEffect(() => {
    dataStore.initializeDefaultData()
    loadData()
  }, [])

  const loadData = () => {
    setSales(dataStore.getSales())
    setInventory(dataStore.getInventory())
  }

  const handleAddSale = async () => {
    if (newSale.product && newSale.quantity && newSale.unitPrice && newSale.paymentMethod) {
      try {
        const response = await fetch("/api/sales", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newSale),
        })

        const result = await response.json()

        if (result.success) {
          // Add to local storage
          const updatedSales = dataStore.addSale(result.sale)
          setSales(updatedSales)

          // Update inventory if product exists
          const inventoryItem = inventory.find((item) => item.product === newSale.product)
          if (inventoryItem) {
            const newExits = inventoryItem.exits + Number.parseInt(newSale.quantity)
            const newCurrentQuantity = inventoryItem.initialQuantity + inventoryItem.entries - newExits
            const newTotalValue = newCurrentQuantity * inventoryItem.unitCost

            const updatedInventory = dataStore.updateInventoryItem(inventoryItem.id, {
              exits: newExits,
              currentQuantity: newCurrentQuantity,
              totalValue: newTotalValue,
            })
            setInventory(updatedInventory)
          }

          setNewSale({ product: "", quantity: "", unitPrice: "", paymentMethod: "" })
          toast({
            title: "Venta registrada",
            description: result.message,
          })
        } else {
          toast({
            title: "Error",
            description: result.error,
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Error al registrar la venta",
          variant: "destructive",
        })
      }
    }
  }

  const handleAddInventoryItem = async () => {
    if (
      newInventoryItem.product &&
      newInventoryItem.code &&
      newInventoryItem.supplier &&
      newInventoryItem.unitCost &&
      newInventoryItem.initialQuantity
    ) {
      try {
        const response = await fetch("/api/inventory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newInventoryItem),
        })

        const result = await response.json()

        if (result.success) {
          const updatedInventory = dataStore.addInventoryItem(result.item)
          setInventory(updatedInventory)
          setNewInventoryItem({ product: "", code: "", supplier: "", unitCost: "", initialQuantity: "" })
          toast({
            title: "Producto agregado",
            description: result.message,
          })
        } else {
          toast({
            title: "Error",
            description: result.error,
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Error al agregar el producto",
          variant: "destructive",
        })
      }
    }
  }

  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0)
  const totalInventoryValue = inventory.reduce((sum, item) => sum + item.totalValue, 0)
  const lowStockItems = inventory.filter((item) => item.currentQuantity < 20)

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Sistema de Ventas e Inventario</h1>
          <p className="text-muted-foreground text-lg">
            Gestión profesional de ventas, inventario y análisis empresarial
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ventas Totales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">${totalSales.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+12% desde el mes pasado</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Inventario</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">${totalInventoryValue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total en stock</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Productos Vendidos</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">
                {sales.reduce((sum, sale) => sum + sale.quantity, 0)}
              </div>
              <p className="text-xs text-muted-foreground">Unidades este mes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{lowStockItems.length}</div>
              <p className="text-xs text-muted-foreground">Productos requieren reposición</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="sales" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="sales">Registro de Ventas</TabsTrigger>
            <TabsTrigger value="inventory">Control de Inventario</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard Ejecutivo</TabsTrigger>
            <TabsTrigger value="data">Gestión de Datos</TabsTrigger>
          </TabsList>

          {/* Sales Registration Tab */}
          <TabsContent value="sales" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Registrar Nueva Venta</CardTitle>
                <CardDescription>Ingrese los detalles de la venta para actualizar el sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="product">Producto</Label>
                    <Input
                      id="product"
                      placeholder="Nombre del producto"
                      value={newSale.product}
                      onChange={(e) => setNewSale({ ...newSale, product: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Cantidad</Label>
                    <Input
                      id="quantity"
                      type="number"
                      placeholder="0"
                      value={newSale.quantity}
                      onChange={(e) => setNewSale({ ...newSale, quantity: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unitPrice">Precio Unitario</Label>
                    <Input
                      id="unitPrice"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newSale.unitPrice}
                      onChange={(e) => setNewSale({ ...newSale, unitPrice: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Método de Pago</Label>
                    <Select
                      value={newSale.paymentMethod}
                      onValueChange={(value) => setNewSale({ ...newSale, paymentMethod: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar método" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Efectivo">Efectivo</SelectItem>
                        <SelectItem value="Tarjeta de Crédito">Tarjeta de Crédito</SelectItem>
                        <SelectItem value="Tarjeta de Débito">Tarjeta de Débito</SelectItem>
                        <SelectItem value="Transferencia">Transferencia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button onClick={handleAddSale} className="w-full">
                      Registrar Venta
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historial de Ventas</CardTitle>
                <CardDescription>Registro completo de todas las transacciones</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Producto</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Precio Unitario</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Método de Pago</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell>{sale.date}</TableCell>
                        <TableCell className="font-medium">{sale.product}</TableCell>
                        <TableCell>{sale.quantity}</TableCell>
                        <TableCell>${sale.unitPrice.toFixed(2)}</TableCell>
                        <TableCell className="font-semibold text-primary">${sale.total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{sale.paymentMethod}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Inventory Management Tab */}
          <TabsContent value="inventory" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Agregar Nuevo Producto
                </CardTitle>
                <CardDescription>Registre un nuevo producto en el inventario</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="inv-product">Producto</Label>
                    <Input
                      id="inv-product"
                      placeholder="Nombre del producto"
                      value={newInventoryItem.product}
                      onChange={(e) => setNewInventoryItem({ ...newInventoryItem, product: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inv-code">Código</Label>
                    <Input
                      id="inv-code"
                      placeholder="Código único"
                      value={newInventoryItem.code}
                      onChange={(e) => setNewInventoryItem({ ...newInventoryItem, code: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inv-supplier">Proveedor</Label>
                    <Input
                      id="inv-supplier"
                      placeholder="Nombre del proveedor"
                      value={newInventoryItem.supplier}
                      onChange={(e) => setNewInventoryItem({ ...newInventoryItem, supplier: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inv-cost">Costo Unitario</Label>
                    <Input
                      id="inv-cost"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newInventoryItem.unitCost}
                      onChange={(e) => setNewInventoryItem({ ...newInventoryItem, unitCost: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="inv-quantity">Cantidad Inicial</Label>
                    <Input
                      id="inv-quantity"
                      type="number"
                      placeholder="0"
                      value={newInventoryItem.initialQuantity}
                      onChange={(e) => setNewInventoryItem({ ...newInventoryItem, initialQuantity: e.target.value })}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Button onClick={handleAddInventoryItem} className="w-full md:w-auto">
                    Agregar Producto
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Control de Inventario</CardTitle>
                <CardDescription>Gestión completa del stock y movimientos de productos</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Código</TableHead>
                      <TableHead>Stock Inicial</TableHead>
                      <TableHead>Entradas</TableHead>
                      <TableHead>Salidas</TableHead>
                      <TableHead>Stock Actual</TableHead>
                      <TableHead>Proveedor</TableHead>
                      <TableHead>Costo Unitario</TableHead>
                      <TableHead>Valor Total</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inventory.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.product}</TableCell>
                        <TableCell>{item.code}</TableCell>
                        <TableCell>{item.initialQuantity}</TableCell>
                        <TableCell className="text-green-600">+{item.entries}</TableCell>
                        <TableCell className="text-red-600">-{item.exits}</TableCell>
                        <TableCell className="font-semibold">{item.currentQuantity}</TableCell>
                        <TableCell>{item.supplier}</TableCell>
                        <TableCell>${item.unitCost.toFixed(2)}</TableCell>
                        <TableCell className="font-semibold text-primary">${item.totalValue.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.currentQuantity < 20
                                ? "destructive"
                                : item.currentQuantity < 50
                                  ? "secondary"
                                  : "default"
                            }
                          >
                            {item.currentQuantity < 20
                              ? "Stock Bajo"
                              : item.currentQuantity < 50
                                ? "Stock Medio"
                                : "Stock Alto"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Executive Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Resumen Ejecutivo</CardTitle>
                  <CardDescription>Métricas clave del negocio</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                    <span className="font-medium">Ventas del Mes</span>
                    <span className="text-2xl font-bold text-primary">${totalSales.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                    <span className="font-medium">Margen de Ganancia</span>
                    <span className="text-2xl font-bold text-green-600">23.5%</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                    <span className="font-medium">Rotación de Inventario</span>
                    <span className="text-2xl font-bold text-blue-600">4.2x</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                    <span className="font-medium">Días de Stock Restante</span>
                    <span className="text-2xl font-bold text-orange-600">45 días</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Alertas del Sistema</CardTitle>
                  <CardDescription>Notificaciones importantes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {lowStockItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-red-800">{item.product}</p>
                        <p className="text-sm text-red-600">Stock: {item.currentQuantity} unidades</p>
                      </div>
                      <Badge variant="destructive">Crítico</Badge>
                    </div>
                  ))}
                  {lowStockItems.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No hay alertas de stock bajo</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            <DataManagement onDataUpdate={loadData} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
