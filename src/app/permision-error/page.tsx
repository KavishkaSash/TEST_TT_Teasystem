'use client'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle, Lock, Shield, UserX } from 'lucide-react'
import React from 'react'

function page() {
    return (
        <div className="min-h-screen w-full bg-slate-50 p-4">
            <div className="mx-auto max-w-3xl space-y-8 py-12">
                {/* Main Warning Alert */}
                <Alert className="border-red-500 bg-red-500/10 text-red-500">
                    <UserX className="h-6 w-6" />
                    <AlertTitle className="text-2xl font-bold">Access Denied</AlertTitle>
                    <AlertDescription className="text-lg">
                        You do not have the required role or permissions to access this resource.
                    </AlertDescription>
                </Alert>

                {/* Role Details Card */}
                <div className="space-y-6 rounded-lg border border-slate-300 bg-white p-6 shadow-sm">
                    <div className="flex items-center space-x-3 text-orange-600">
                        <Shield className="h-8 w-8" />
                        <h2 className="text-xl font-semibold">Role Permission Error</h2>
                    </div>

                    <div className="space-y-4">
                        <p className="text-lg text-slate-700">
                            Your current user role does not have sufficient privileges for this action.
                        </p>

                        <div className="flex items-center space-x-2 text-amber-600">
                            <Lock className="h-5 w-5" />
                            <span>Administrative privileges required</span>
                        </div>


                    </div>
                </div>

                {/* Action Items */}
                <div className="space-y-4 rounded-lg border border-blue-200 bg-blue-50 p-6">
                    <h3 className="text-lg font-medium text-blue-900 flex items-center space-x-2">
                        <AlertCircle className="h-5 w-5" />
                        <span>How to resolve this:</span>
                    </h3>
                    <ul className="list-disc space-y-2 pl-5 text-blue-800">
                        <li>Contact your administrator to request the necessary role permissions</li>
                        <li>Verify that your account has been assigned the correct user role</li>
                        <li>Check if your role permissions have recently changed or expired</li>
                        <li>Ensure you are logged in with the correct user account</li>
                    </ul>
                </div>

                {/* Support Contact */}
                <div className="text-center space-y-2">
                    <p className="text-slate-600">Need help with role permissions?</p>
                    <p className="text-sm text-slate-500">
                        Contact your system administrator or IT support team
                    </p>
                </div>
            </div>
        </div>
    )
}

export default page