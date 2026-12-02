// components/NotificationSidebar.tsx
'use client'
import { useNotifications } from '@/app/contexts/NotificationContext'
import { Bell, X, Check, AlertCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface NotificationSidebarProps {
    onClose?: () => void
}

export function NotificationSidebar({ onClose }: NotificationSidebarProps) {
    const {
        newSamplesCount,
        notifications,
        clearNotifications,
        clearNewSamples
    } = useNotifications()

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'new_samples': return <Info className="h-4 w-4 text-blue-500" />
            case 'success': return <Check className="h-4 w-4 text-green-500" />
            case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />
            default: return <Bell className="h-4 w-4 text-gray-500" />
        }
    }

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div
            className="fixed right-0 z-50 flex w-80 flex-col overflow-hidden border-l border-gray-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900"
            style={{
                top: 'var(--environment-banner-height, 0px)',
                height: 'calc(100% - var(--environment-banner-height, 0px))',
            }}
        >
            {/* Header */}
            <div className="bg-[#875A7B] text-white p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Bell className="h-5 w-5" />
                        <h2 className="text-lg font-semibold">Notifications</h2>
                        {newSamplesCount > 0 && (
                            <Badge className="bg-red-500 text-white">
                                {newSamplesCount}
                            </Badge>
                        )}
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="text-white hover:bg-white/20"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* New samples summary */}
            {newSamplesCount > 0 && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-medium text-blue-900 dark:text-blue-100">New Samples</h3>
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                {newSamplesCount} new sample{newSamplesCount === 1 ? '' : 's'} received
                            </p>
                        </div>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={clearNewSamples}
                            className="text-blue-600 border-blue-300 hover:bg-blue-100 dark:hover:bg-blue-800"
                        >
                            Clear
                        </Button>
                    </div>
                </div>
            )}

            {/* Notifications list */}
            <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No notifications yet</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200 dark:divide-slate-700">
                        {notifications.map((notification) => (
                            <div key={notification.id} className="p-4 hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                <div className="flex items-start space-x-3">
                                    <div className="flex-shrink-0">
                                        {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-gray-900 dark:text-gray-100">
                                            {notification.message}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            {formatTime(notification.timestamp)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={clearNotifications}
                    className="w-full"
                    disabled={notifications.length === 0}
                >
                    Clear All Notifications
                </Button>
            </div>
        </div>
    )
}

// Export the existing NotificationToggle component (no changes needed)
export function NotificationToggle({
    isOpen,
    onToggle
}: {
    isOpen: boolean
    onToggle: () => void
}) {
    const { newSamplesCount } = useNotifications()

    return (
        <Button
            variant="outline"
            size="sm"
            onClick={onToggle}
            className="relative border-[#875A7B] text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
        >
            <Bell className="h-4 w-4" />
            {newSamplesCount > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-red-500 text-white text-xs h-5 w-5 p-0 flex items-center justify-center">
                    {newSamplesCount > 9 ? '9+' : newSamplesCount}
                </Badge>
            )}
        </Button>
    )
}
