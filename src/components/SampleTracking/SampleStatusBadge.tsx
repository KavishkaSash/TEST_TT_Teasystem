import React from 'react'
import type { StatusType } from '@/app/types/sample'

const StatusBadge = ({ status }: { status: StatusType['status'] }) => {
    const getStatusStyles = (status: StatusType['status']): string => {
        switch (status?.toLowerCase()) {
            case 'sent':
                return 'bg-blue-100 text-blue-800'
            case 'draft':
                return 'bg-gray-200 text-gray-800'
            case 'done':
                return 'bg-green-100 text-green-800'
            case 'cancel':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const formatStatus = (status: StatusType['status']): string => {
        if (!status) return ''
        if (status.toLowerCase() === 'in_progress') {
            return 'In Progress'
        }
        return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    }

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusStyles(status)}`}
        >
            {formatStatus(status)}
        </span>
    )
}

export default StatusBadge