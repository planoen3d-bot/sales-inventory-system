"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Download, Upload, Database, RefreshCw } from "lucide-react"
import { dataStore } from "@/lib/data-store"
import { useToast } from "@/hooks/use-toast"

interface DataManagementProps {
  onDataUpdate: () => void
}

export function DataManagement({ onDataUpdate }: DataManagementProps) {
  const [importData, setImportData] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleExport = () => {
    try {
      const data = dataStore.exportData()
      const blob = new Blob([data], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `sales-inventory-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast({
        title: "Exportación exitosa",
        description: "Los datos se han exportado correctamente",
      })
    } catch (error) {
      toast({
        title: "Error de exportación",
        description: "No se pudieron exportar los datos",
        variant: "destructive",
      })
    }
  }

  const handleImport = () => {
    if (!importData.trim()) {
      toast({
        title: "Error",
        description: "Por favor ingrese los datos a importar",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      const result = dataStore.importData(importData)
      if (result.success) {
        toast({
          title: "Importación exitosa",
          description: result.message,
        })
        setImportData("")
        onDataUpdate()
      } else {
        toast({
          title: "Error de importación",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error inesperado durante la importación",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetData = () => {
    if (confirm("¿Está seguro de que desea restablecer todos los datos? Esta acción no se puede deshacer.")) {
      localStorage.clear()
      dataStore.initializeDefaultData()
      onDataUpdate()
      toast({
        title: "Datos restablecidos",
        description: "Se han cargado los datos por defecto",
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Gestión de Datos
          </CardTitle>
          <CardDescription>Exporte, importe o respalde sus datos del sistema</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={handleExport} variant="outline" className="flex items-center gap-2 bg-transparent">
              <Download className="h-4 w-4" />
              Exportar Datos
            </Button>
            <Button onClick={handleResetData} variant="outline" className="flex items-center gap-2 bg-transparent">
              <RefreshCw className="h-4 w-4" />
              Restablecer Datos
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Importar Datos
          </CardTitle>
          <CardDescription>Pegue los datos JSON exportados previamente para restaurar información</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="import-data">Datos JSON</Label>
            <Textarea
              id="import-data"
              placeholder="Pegue aquí los datos JSON exportados..."
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              rows={8}
            />
          </div>
          <Button onClick={handleImport} disabled={isLoading || !importData.trim()} className="w-full">
            {isLoading ? "Importando..." : "Importar Datos"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
