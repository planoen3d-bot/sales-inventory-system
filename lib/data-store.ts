export interface Sale {
  id: string
  date: string
  product: string
  quantity: number
  unitPrice: number
  total: number
  paymentMethod: string
}

export interface InventoryItem {
  id: string
  product: string
  code: string
  initialQuantity: number
  entries: number
  exits: number
  currentQuantity: number
  supplier: string
  unitCost: number
  totalValue: number
}

const SALES_KEY = "sales-inventory-sales"
const INVENTORY_KEY = "sales-inventory-inventory"

export const dataStore = {
  // Sales operations
  getSales(): Sale[] {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(SALES_KEY)
    return stored ? JSON.parse(stored) : []
  },

  saveSales(sales: Sale[]): void {
    if (typeof window === "undefined") return
    localStorage.setItem(SALES_KEY, JSON.stringify(sales))
  },

  addSale(sale: Sale): Sale[] {
    const sales = this.getSales()
    const newSales = [...sales, sale]
    this.saveSales(newSales)
    return newSales
  },

  // Inventory operations
  getInventory(): InventoryItem[] {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(INVENTORY_KEY)
    return stored ? JSON.parse(stored) : []
  },

  saveInventory(inventory: InventoryItem[]): void {
    if (typeof window === "undefined") return
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(inventory))
  },

  updateInventoryItem(id: string, updates: Partial<InventoryItem>): InventoryItem[] {
    const inventory = this.getInventory()
    const updatedInventory = inventory.map((item) => (item.id === id ? { ...item, ...updates } : item))
    this.saveInventory(updatedInventory)
    return updatedInventory
  },

  addInventoryItem(item: InventoryItem): InventoryItem[] {
    const inventory = this.getInventory()
    const newInventory = [...inventory, item]
    this.saveInventory(newInventory)
    return newInventory
  },

  // Data export/import
  exportData(): string {
    const data = {
      sales: this.getSales(),
      inventory: this.getInventory(),
      exportDate: new Date().toISOString(),
    }
    return JSON.stringify(data, null, 2)
  },

  importData(jsonData: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonData)
      if (data.sales && Array.isArray(data.sales)) {
        this.saveSales(data.sales)
      }
      if (data.inventory && Array.isArray(data.inventory)) {
        this.saveInventory(data.inventory)
      }
      return { success: true, message: "Datos importados correctamente" }
    } catch (error) {
      return { success: false, message: "Error al importar datos: formato inválido" }
    }
  },

  // Initialize with default data if empty
  initializeDefaultData(): void {
    if (this.getSales().length === 0) {
      const defaultSales: Sale[] = [
        {
          id: "1",
          date: "2024-01-15",
          product: "Laptop HP Pavilion",
          quantity: 2,
          unitPrice: 899.99,
          total: 1799.98,
          paymentMethod: "Tarjeta de Crédito",
        },
        {
          id: "2",
          date: "2024-01-15",
          product: "Mouse Inalámbrico",
          quantity: 5,
          unitPrice: 29.99,
          total: 149.95,
          paymentMethod: "Efectivo",
        },
      ]
      this.saveSales(defaultSales)
    }

    if (this.getInventory().length === 0) {
      const defaultInventory: InventoryItem[] = [
        {
          id: "1",
          product: "Laptop HP Pavilion",
          code: "LHP001",
          initialQuantity: 50,
          entries: 20,
          exits: 15,
          currentQuantity: 55,
          supplier: "HP Distribuidor",
          unitCost: 750.0,
          totalValue: 41250.0,
        },
        {
          id: "2",
          product: "Mouse Inalámbrico",
          code: "MIW002",
          initialQuantity: 100,
          entries: 50,
          exits: 25,
          currentQuantity: 125,
          supplier: "Tech Supplies",
          unitCost: 15.0,
          totalValue: 1875.0,
        },
      ]
      this.saveInventory(defaultInventory)
    }
  },
}
