"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { LoadingSpinner } from "@/components/OrderBook/LoadingSpinner"
import { AlertTriangle, CheckCircle, Clock, Calendar, TrendingUp, ClipboardList } from "lucide-react"
import { formatDate } from "@/components/OrderBook/utils/orderBookHelpers"
import type { ComplianceDashboard as ComplianceDashboardData } from "@/components/OrderBook/types"

export function ComplianceDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["compliance", "dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/compliance/dashboard")
      if (!response.ok) throw new Error("Failed to fetch dashboard data")
      const result = await response.json()
      return result.data as ComplianceDashboardData
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load dashboard</h3>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  const { statistics, recent_assignments } = data

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total_assignments}</div>
            <p className="text-xs text-muted-foreground">All compliance assignments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{statistics.pending_assignments}</div>
            <p className="text-xs text-muted-foreground">Awaiting completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{statistics.completed_assignments}</div>
            <p className="text-xs text-muted-foreground">Successfully completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{statistics.overdue_assignments}</div>
            <p className="text-xs text-muted-foreground">Past due date</p>
          </CardContent>
        </Card>
      </div>

      {/* Completion Rate */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Completion Rate</span>
          </CardTitle>
          <CardDescription>Overall compliance completion performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Completion Rate</span>
              <span className="text-2xl font-bold">{statistics.completion_rate}%</span>
            </div>
            <Progress value={statistics.completion_rate} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{statistics.completed_assignments} completed</span>
              <span>{statistics.pending_assignments} pending</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Due Today */}
      {statistics.due_today > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-orange-800">
              <Calendar className="h-5 w-5" />
              <span>Due Today</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{statistics.due_today}</div>
            <p className="text-sm text-orange-700">assignments are due today</p>
          </CardContent>
        </Card>
      )}

      {/* Recent Assignments */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Assignments</CardTitle>
          <CardDescription>Latest compliance assignments activity</CardDescription>
        </CardHeader>
        <CardContent>
          {recent_assignments.length > 0 ? (
            <div className="space-y-4">
              {recent_assignments.map((assignment) => (
                <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div>
                        <p className="font-medium">{assignment.compliance_name}</p>
                        <p className="text-sm text-gray-600">{assignment.shipment_name}</p>
                        <p className="text-xs text-gray-500">
                          {assignment.responsible_user_name && `Assigned to: ${assignment.responsible_user_name}`}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {assignment.due_date && (
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Due</p>
                        <p className="text-sm font-medium">{formatDate(assignment.due_date)}</p>
                      </div>
                    )}
                    <Badge
                      className={
                        assignment.status === "completed"
                          ? "bg-green-100 text-green-800 border-green-200"
                          : assignment.is_overdue
                            ? "bg-red-100 text-red-800 border-red-200"
                            : "bg-yellow-100 text-yellow-800 border-yellow-200"
                      }
                    >
                      {assignment.status === "completed" ? "Completed" : assignment.is_overdue ? "Overdue" : "Pending"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No recent assignments</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
