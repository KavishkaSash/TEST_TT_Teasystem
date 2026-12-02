"use client"

import type React from "react"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { LoadingSpinner } from "./LoadingSpinner"
import { useToast } from "@/hooks/use-toast"
import { Plus, Edit, Trash2, Calendar, User, FileText, CheckCircle, CheckCircle2, XCircle, Clock, AlertTriangle, Save, X, Shield, Award } from "lucide-react"
import { formatDate } from "./utils/orderBookHelpers"
import type { ComplianceAssignment } from "./types"
 
interface ComplianceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  shipmentId: number
  shipmentName: string
}

interface ComplianceAssignmentForm {
  compliance_id: number
  shipment_id: number
  description: string
  due_date: string
  responsible_user_id: number | null
  status: "pending" | "completed"
}

export function ComplianceDialog({ open, onOpenChange, shipmentId, shipmentName }: ComplianceDialogProps) {
  const [activeTab, setActiveTab] = useState("view")
  const [editingAssignment, setEditingAssignment] = useState<ComplianceAssignment | null>(null)
  const [formData, setFormData] = useState<ComplianceAssignmentForm>({
    compliance_id: 0,
    shipment_id: shipmentId,
    description: "",
    due_date: "",
    responsible_user_id: null,
    status: "pending",
  })

  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Fetch compliance assignments for this shipment
  const {
    data: assignmentsResponse,
    isLoading: assignmentsLoading,
    refetch: refetchAssignments,
    error: assignmentsError,
  } = useQuery({
    queryKey: ["compliance", "assignments", shipmentId],
    queryFn: async () => {
      const response = await fetch(`/api/compliance/assignments?shipment_id=${shipmentId}`)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      return response.json()
    },
    enabled: open,
    retry: 2,
    staleTime: 30000,
  })

  // Fetch compliance options for dropdowns
  const {
    data: optionsResponse,
    isLoading: optionsLoading,
    error: optionsError,
  } = useQuery({
    queryKey: ["compliance", "options"],
    queryFn: async () => {
      const response = await fetch("/api/compliance/options")
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
 
      const data = await response.json()
      return data                 
    },
    enabled: open,
    retry: 2,
    staleTime: 5 * 60 * 1000,
  })

  // Extract data from API responses  
  const assignments = assignmentsResponse?.success ? assignmentsResponse.data : []
  const options = optionsResponse?.success && optionsResponse?.data?.data ? optionsResponse.data.data : null

  // Create assignment mutation
  const createMutation = useMutation({
    mutationFn: async (data: ComplianceAssignmentForm) => {
      const response = await fetch("/api/compliance/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      return response.json()
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Compliance assignment created successfully" })
      refetchAssignments()
      resetForm()
      setActiveTab("view")
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  // Update assignment mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ComplianceAssignmentForm }) => {
      const response = await fetch(`/api/compliance/assignments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      return response.json()
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Compliance assignment updated successfully" })
      refetchAssignments()
      setEditingAssignment(null)
      resetForm()
      setActiveTab("view")
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })

  // Delete assignment mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/compliance/assignments/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      return response.json()
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Compliance assignment deleted successfully" })
      refetchAssignments()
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
      compliance_id: 0,
      shipment_id: shipmentId,
      description: "",
      due_date: "",
      responsible_user_id: null,
      status: "pending",
    })
    setEditingAssignment(null)
  }

  const handleEdit = (assignment: ComplianceAssignment) => {
    setEditingAssignment(assignment)
    setFormData({
      compliance_id: assignment.compliance_id,
      shipment_id: assignment.shipment_id,
      description: assignment.description || "",
      due_date: assignment.due_date || "",
      responsible_user_id: assignment.responsible_user_id || null,
      status: assignment.status,
    })
    setActiveTab("form")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.compliance_id) {
      toast({
        title: "Validation Error",
        description: "Please select a compliance requirement",
        variant: "destructive",
      })
      return
    }

    if (editingAssignment) {
      updateMutation.mutate({ id: editingAssignment.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this compliance assignment?")) {
      deleteMutation.mutate(id)
    }
  }

  const getStatusColor = (status: string, isOverdue?: boolean) => {
    if (status === "completed") return "bg-green-100 text-green-800 border-green-200"
    if (isOverdue) return "bg-red-100 text-red-800 border-red-200"
    return "bg-yellow-100 text-yellow-800 border-yellow-200"
  }

  const getStatusIcon = (status: string, isOverdue?: boolean) => {
    if (status === "completed") return <CheckCircle className="h-4 w-4" />
    if (isOverdue) return <AlertTriangle className="h-4 w-4" />
    return <Clock className="h-4 w-4" />
  }

  // Calculate compliance metrics for display
  const compliantCount = assignments ? assignments.filter((a: ComplianceAssignment) => a.status === "completed").length : 0
  const totalCount = assignments ? assignments.length : 0
  const hasValidOptions = options && options.compliance_requirements && Array.isArray(options.compliance_requirements)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <div className="flex items-center justify-center">
          <Button
            variant="outline"
            size="sm"
            className="border-[#875A7B] bg-transparent text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
          >
            <Shield className="mr-1 h-4 w-4" />
            Compliances
            <Badge
              variant={compliantCount === totalCount && totalCount > 0 ? 'default' : 'destructive'}
              className="ml-2 flex h-6 w-6 items-center justify-center p-0 text-xs text-white"
            >
              {compliantCount}/{totalCount}
            </Badge>
          </Button>
        </div>
      </DialogTrigger>
      
      <DialogContent className="max-h-[80vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <Shield className="h-6 w-6 text-[#875A7B]" />
            <span>Operation Management Portal</span>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="font-mono">
                {shipmentName}
              </Badge>
              <Badge
                variant={compliantCount === totalCount && totalCount > 0 ? 'default' : 'destructive'}
                className="bg-[#875A7B] text-white"
              >
                {compliantCount}/{totalCount} Compliant
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Compliant Certificates - Show at top when there are completed ones */}
          {assignments && assignments.filter((a: ComplianceAssignment) => a.status === "completed").length > 0 && (
            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-green-700">
                  <Award className="h-5 w-5" />
                  <span>Compliant Certificates</span>
                  <Badge className="bg-green-100 text-green-800">
                    {assignments.filter((a: ComplianceAssignment) => a.status === "completed").length} active
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {assignments
                    .filter((a: ComplianceAssignment) => a.status === "completed")
                    .map((assignment: ComplianceAssignment) => (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3"
                      >
                        <div>
                          <p className="font-medium text-green-800">
                            {assignment.compliance_name}
                          </p>
                          <p className="text-sm text-green-600">
                            {assignment.responsible_user_name || 'Unassigned'}
                          </p>
                        </div>
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="view">All Assignments</TabsTrigger>
              <TabsTrigger value="form">{editingAssignment ? "Edit Assignment" : "New Assignment"}</TabsTrigger>
            </TabsList>

            <TabsContent value="view" className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-[#875A7B]" />
                  <span className="text-lg font-semibold">All Assignments</span>
                  <Badge variant="secondary">{totalCount} total</Badge>
                </div>
                <Button
                  onClick={() => {
                    resetForm()
                    setActiveTab("form")
                  }}
                  size="sm"
                  disabled={optionsLoading}
                  className="bg-[#875A7B] text-white hover:bg-[#6d4862]"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Assignment
                </Button>
              </div>

              {assignmentsLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="md" text="Loading assignments..." />
                </div>
              ) : assignmentsError ? (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load assignments</h3>
                  <p className="text-gray-600 mb-4">{assignmentsError.message}</p>
                  <Button onClick={() => refetchAssignments()}>Try Again</Button>
                </div>
              ) : assignments && assignments.length > 0 ? (
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="font-semibold">Compliance Requirement</TableHead>
                          <TableHead className="font-semibold">Description</TableHead>
                          <TableHead className="font-semibold">Due Date</TableHead>
                          <TableHead className="font-semibold">Responsible</TableHead>
                          <TableHead className="text-center font-semibold">Status</TableHead>
                          <TableHead className="text-center font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {assignments.map((assignment: ComplianceAssignment) => (
                          <TableRow
                            key={assignment.id}
                            className={`transition-colors ${
                              assignment.status === "completed"
                                ? 'bg-green-50 hover:bg-green-100'
                                : assignment.is_overdue
                                  ? 'bg-red-50 hover:bg-red-100'
                                  : 'hover:bg-gray-50'
                            }`}
                          >
                            <TableCell className="font-medium">{assignment.compliance_name}</TableCell>
                            <TableCell className="max-w-xs truncate">
                              {assignment.description || '-'}
                            </TableCell>
                            <TableCell>
                              {assignment.due_date ? formatDate(assignment.due_date) : '-'}
                            </TableCell>
                            <TableCell>{assignment.responsible_user_name || 'Unassigned'}</TableCell>
                            <TableCell className="text-center">
                              {assignment.status === "completed" ? (
                                <div className="flex items-center justify-center">
                                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                                  <span className="ml-2 font-medium text-green-700">Compliant</span>
                                </div>
                              ) : assignment.is_overdue ? (
                                <div className="flex items-center justify-center">
                                  <XCircle className="h-5 w-5 text-red-600" />
                                  <span className="ml-2 font-medium text-red-700">Overdue</span>
                                </div>
                              ) : (
                                <div className="flex items-center justify-center">
                                  <Clock className="h-5 w-5 text-yellow-600" />
                                  <span className="ml-2 font-medium text-yellow-700">Pending</span>
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(assignment)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDelete(assignment.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Compliance Assignments</h3>
                    <p className="text-gray-600 mb-4">This shipment has no compliance assignments yet.</p>
                    <Button 
                      onClick={() => setActiveTab("form")} 
                      disabled={optionsLoading}
                      className="bg-[#875A7B] text-white hover:bg-[#6d4862]"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Assignment
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="form" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{editingAssignment ? "Edit Assignment" : "New Compliance Assignment"}</CardTitle>
                  <CardDescription>
                    {editingAssignment
                      ? "Update the compliance assignment details"
                      : "Create a new compliance assignment for this shipment"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {optionsLoading ? (
                    <div className="flex justify-center py-8">
                      <LoadingSpinner size="md" text="Loading options..." />
                    </div>
                  ) : optionsError ? (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load options</h3>
                      <p className="text-gray-600 mb-4">{optionsError.message}</p>
                      <Button onClick={() => queryClient.invalidateQueries({ queryKey: ["compliance", "options"] })}>Retry</Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="compliance_id">Compliance Requirement *</Label>
                          <Select
                            value={formData.compliance_id === 0 ? "" : formData.compliance_id.toString()}
                            onValueChange={(value) =>
                              setFormData((prev) => ({ ...prev, compliance_id: Number.parseInt(value) }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  hasValidOptions && options.compliance_requirements.length > 0
                                    ? "Select compliance requirement"
                                    : "No requirements available"
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {hasValidOptions && options.compliance_requirements.length > 0 ? (
                                options.compliance_requirements.map((req: any) => (
                                  <SelectItem key={req.id} value={req.id.toString()}>
                                    {req.name || req.title || req.description || `Requirement ${req.id}`}
                                  </SelectItem>
                                ))
                              ) : (
                                <SelectItem value="no-data" disabled>
                                  {optionsLoading ? "Loading..." : "No requirements available"}
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="status">Status</Label>
                          <Select
                            value={formData.status}
                            onValueChange={(value: "pending" | "completed") =>
                              setFormData((prev) => ({ ...prev, status: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="due_date">Due Date</Label>
                          <Input
                            id="due_date"
                            type="date"
                            value={formData.due_date}
                            onChange={(e) => setFormData((prev) => ({ ...prev, due_date: e.target.value }))}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="responsible_user_id">Responsible User</Label>
                          <Select
                            value={formData.responsible_user_id?.toString() || "0"}
                            onValueChange={(value) =>
                              setFormData((prev) => ({
                                ...prev,
                                responsible_user_id: value === "0" ? null : Number.parseInt(value),
                              }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select user (optional)" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0">No assignment</SelectItem>
                              {options?.users && Array.isArray(options.users) && options.users.map((user: any) => (
                                <SelectItem key={user.id} value={user.id.toString()}>
                                  {user.name || user.username || user.email || `User ${user.id}`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          placeholder="Enter assignment description..."
                          value={formData.description}
                          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                          rows={3}
                        />
                      </div>

                      <div className="flex justify-end space-x-2 pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            resetForm()
                            setActiveTab("view")
                          }}
                        >
                          <X className="h-4 w-4 mr-2" />
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={
                            createMutation.isPending ||
                            updateMutation.isPending ||
                            !hasValidOptions ||
                            !options?.compliance_requirements?.length
                          }
                          className="bg-[#875A7B] text-white hover:bg-[#6d4862]"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          {editingAssignment ? "Update" : "Create"} Assignment
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Summary Statistics */}
          {assignments && assignments.length > 0 && (
            <Card className="bg-gray-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{compliantCount}</p>
                      <p className="text-sm text-gray-600">Compliant</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{totalCount - compliantCount}</p>
                      <p className="text-sm text-gray-600">Non-Compliant</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-[#875A7B]">{totalCount}</p>
                      <p className="text-sm text-gray-600">Total</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-700">
                      Compliance Rate:{' '}
                      {totalCount > 0 ? Math.round((compliantCount / totalCount) * 100) : 0}%
                    </p>
                    <div className="mt-2 h-2 w-32 rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-[#875A7B] transition-all duration-300"
                        style={{
                          width: `${totalCount > 0 ? (compliantCount / totalCount) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
