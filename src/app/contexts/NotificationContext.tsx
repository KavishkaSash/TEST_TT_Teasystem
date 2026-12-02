// contexts/NotificationContext.tsx
'use client'
import { createContext, useContext, useState, ReactNode } from 'react'

interface NotificationData {
    id: number
    message: string
    type: 'new_samples' | 'sample_update' | 'error' | 'success'
    timestamp: Date
    count?: number
}

interface NotificationContextType {
    newSamplesCount: number
    notifications: NotificationData[]
    setNewSamplesCount: (count: number) => void
    addNotification: (notification: Omit<NotificationData, 'id' | 'timestamp'>) => void
    clearNotifications: () => void
    clearNewSamples: () => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
    const [newSamplesCount, setNewSamplesCount] = useState(0)
    const [notifications, setNotifications] = useState<NotificationData[]>([])

    const addNotification = (notification: Omit<NotificationData, 'id' | 'timestamp'>) => {
        const newNotification: NotificationData = {
            ...notification,
            id: Date.now(),
            timestamp: new Date()
        }
        setNotifications(prev => [newNotification, ...prev].slice(0, 50)) // Keep only last 50 notifications
    }

    const clearNotifications = () => {
        setNotifications([])
        setNewSamplesCount(0)
    }

    const clearNewSamples = () => {
        setNewSamplesCount(0)
    }

    return (
        <NotificationContext.Provider value={{
            newSamplesCount,
            notifications,
            setNewSamplesCount,
            addNotification,
            clearNotifications,
            clearNewSamples
        }}>
            {children}
        </NotificationContext.Provider>
    )
}

export function useNotifications() {
    const context = useContext(NotificationContext)
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider')
    }
    return context
}
