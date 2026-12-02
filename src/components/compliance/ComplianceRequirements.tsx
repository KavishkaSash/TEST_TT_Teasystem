"use client"

import type React from "react"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { LoadingSpinner } from "@/components/OrderBook/LoadingSpinner"
import { useToast } from "@/hooks/use-toast"
import { Plus, Edit, Trash2, Search, FileText } from "lucide-react"
import { formatDate } from "@/components/OrderBook/utils/orderBookHelpers"
import type { ComplianceRequirement, ComplianceRequirementFormData } from "@/components/OrderBook/types"

export function ComplianceRequirements() {
  const [searchQuery, setSearchQuery] = useState("")
  const [showDialog, setShowDialog] = useState(false)
  const [editingRequirement, setEditingRequirement] = useState<ComplianceRequirement | null>(null)
  const [formData, setFormData] = useState<ComplianceRequirementFormData>({
    name: "",
    description: "",
    active: true,
  })

  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Fetch compliance requirements
  const {
    data: requirements,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["compliance", "requirements", searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (searchQuery) params.append("search", searchQuery)

      const response = await fetch(`/api/compliance/requirements?${params}`)
      if (!response.ok) throw new Error("Failed to fetch requirements")
      const result = await response.json()
      return result.data as ComplianceRequirement[]
    },
    staleTime: 5 * 60 * 1000,
  })

  // Create requirement mutation
  const createMutation = useMutation({
    mutationFn: async (data: ComplianceRequirementFormData) => {
      const response = await fetch("/api/compliance/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.details || "Failed to create requirement")
      }
      return response.json()
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Compliance requirement created successfully" })
      refetch()
      resetForm()
      setShowDialog(false)
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  // Update requirement mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ComplianceRequirementFormData }) => {
      const response = await fetch(`/api/compliance/requirements/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.details || "Failed to update requirement")
      }
      return response.json()
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Compliance requirement updated successfully" })
      refetch()
      resetForm()
      setShowDialog(false)
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  // Delete requirement mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/compliance/requirements/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.details || "Failed to delete requirement")
      }
      return response.json()
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Compliance requirement deleted successfully" })
      refetch()
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      active: true,
    })
    setEditingRequirement(null)
  }

  const handleEdit = (requirement: ComplianceRequirement) => {
    setEditingRequirement(requirement)
    setFormData({
      name: requirement.name,
      description: requirement.description || "",
      active: requirement.active,
    })
    setShowDialog(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Requirement name is required",
        variant: "destructive",
      })
      return
    }

    if (editingRequirement) {
      updateMutation.mutate({ id: editingRequirement.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this compliance requirement?")) {
      deleteMutation.mutate(id)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header with Search and Add Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search requirements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="h-4 w-4 mr-2" />
              New Requirement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingRequirement ? "Edit Requirement" : "New Compliance Requirement"}</DialogTitle>
              <DialogDescription>
                {editingRequirement
                  ? "Update the compliance requirement details"
                  : "Create a new compliance requirement that can be assigned to shipments"}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter requirement name..."
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter requirement description..."
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="active"
                  checked={formData.active}
                  onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, active: checked }))}
                />
                <Label htmlFor="active">Active</Label>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetForm()
                    setShowDialog(false)
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingRequirement ? "Update" : "Create"} Requirement
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Requirements List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Loading requirements..." />
        </div>
      ) : requirements && requirements.length > 0 ? (
        <div className="grid gap-4">
          {requirements.map((requirement) => (
            <Card key={requirement.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-medium text-gray-900">{requirement.name}</h3>
                      <Badge variant={requirement.active ? "default" : "secondary"}>
                        {requirement.active ? "Active" : "Inactive"}
                      </Badge>
                      {requirement.assignments_count !== undefined && (
                        <Badge variant="outline">
                          {requirement.assignments_count} assignment{requirement.assignments_count !== 1 ? "s" : ""}
                        </Badge>
                      )}
                    </div>

                    {requirement.description && <p className="text-sm text-gray-600">{requirement.description}</p>}

                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Created: {formatDate(requirement.create_date)}</span>
                      {requirement.write_date !== requirement.create_date && (
                        <span>Updated: {formatDate(requirement.write_date)}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(requirement)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(requirement.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Compliance Requirements</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery
                ? "No requirements match your search criteria."
                : "Create your first compliance requirement to get started."}
            </p>
            <Button onClick={() => setShowDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Requirement
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
