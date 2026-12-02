'use client'

import React, { useState } from 'react'
import {
  FileText,
  ListCheck,
  LogOut,
  FileChartColumn,
  LeafIcon,
  Menu,
  TestTubes,
  IndentDecrease,
  Orbit,
  Bell,
  JoystickIcon,
  Package,
  Route,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { motion } from 'framer-motion'
import { useNotifications } from '@/app/contexts/NotificationContext'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { DashboardIcon } from '@radix-ui/react-icons'
import { RoleType } from '@/app/types/userRoleTypes'
import { getMenuItems as getMenuItemsFromUtils, canSeeSampleDispatch } from '@/utils/roleUtils'

// Icon mapping for converting string names to React elements
const iconMap = {
  DashboardIcon: <DashboardIcon />,
  Orbit: <Orbit />,
  FileText: <FileText />,
  ListCheck: <ListCheck />,
  LeafIcon: <LeafIcon />,
  FileChartColumn: <FileChartColumn />,
  TestTubes: <TestTubes />,
  JoystickIcon: <JoystickIcon />,
  Package: <Package />,
  Route: <Route />,
} as const

// Convert utility menu items to React elements
const getMenuItems = (role: RoleType | undefined) => {
  const utilityMenuItems = getMenuItemsFromUtils(role)

  return utilityMenuItems.map(item => ({
    ...item,
    icon: iconMap[item.icon as keyof typeof iconMap] || <DashboardIcon />
  }))
}

interface SidebarProps {
  onToggle?: (expanded: boolean) => void
  defaultExpanded?: boolean
  userEmail?: string | null
  userRole?: RoleType
  userName?: string | null
  onNotificationToggle?: () => void
  showNotificationToggle?: boolean
}

const Sidebar: React.FC<SidebarProps> = ({
  onToggle,
  defaultExpanded = true,
  userEmail,
  userRole,
  userName,
  onNotificationToggle,
  showNotificationToggle = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const { newSamplesCount, clearNewSamples } = useNotifications()
  const pathname = usePathname() ?? ''

  const handleToggle = () => {
    const newExpandedState = !isExpanded
    setIsExpanded(newExpandedState)
    if (onToggle) onToggle(newExpandedState)
  }

  const handleSignOut = async () => {
    window.location.assign('/api/auth/logout')
  }

  // Get menu items
  const menuItems = getMenuItems(userRole)

  // Check if user can see sample dispatch (for notification visibility)
  const canSeeDispatch = canSeeSampleDispatch(userRole)

  // If we don't have user data, show minimal sidebar
  if (!userEmail || !userRole) {
    return (
      <div className="h-full">
        <div
          className={cn(
            'flex h-full flex-col overflow-hidden border-r bg-background',
            'transition-all duration-300 ease-in-out',
            isExpanded ? 'w-72' : 'w-20',
          )}
        >
          {/* Header - Original Design */}
          <div className="flex items-center justify-between border-b px-4 py-5">
            <motion.span
              className={cn(
                'font-bold tracking-wide',
                'text-slate-800 dark:text-slate-200',
                isExpanded ? 'text-xl' : 'text-base opacity-90',
                'overflow-hidden whitespace-nowrap pl-1',
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {isExpanded ? 'Tea Management' : 'TM'}
            </motion.span>
            <Button variant="ghost" size="icon" onClick={handleToggle}>
              {isExpanded ? (
                <IndentDecrease className="h-5 w-5 text-slate-600" />
              ) : (
                <Menu className="h-5 w-5 text-slate-600" />
              )}
            </Button>
          </div>

          <nav className="flex-1 overflow-y-auto px-2 py-4">
            <div className="space-y-2">
              <div className="flex items-center justify-center py-8">
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  Loading...
                </div>
              </div>
            </div>
          </nav>

          <div className="mt-auto border-t p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
              {isExpanded && (
                <div className="flex-1">
                  <div className="mb-2 h-4 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-6 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full">
      <div
        className={cn(
          'flex h-full flex-col overflow-hidden border-r bg-background',
          'transition-all duration-300 ease-in-out',
          isExpanded ? 'w-72' : 'w-20',
        )}
      >
        {/* Header - Keep Original Design */}
        <div className="flex items-center justify-between border-b px-4 py-5">
          <motion.span
            className={cn(
              'font-bold tracking-wide',
              'text-slate-800 dark:text-slate-200',
              isExpanded ? 'text-xl' : 'text-base opacity-90',
              'overflow-hidden whitespace-nowrap pl-1',
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {isExpanded ? 'Tea Management' : 'TM'}
          </motion.span>
          <Button variant="ghost" size="icon" onClick={handleToggle}>
            {isExpanded ? (
              <IndentDecrease className="h-5 w-5 text-slate-600" />
            ) : (
              <Menu className="h-5 w-5 text-slate-600" />
            )}
          </Button>
        </div>

        {/* Notification Section - Below Header */}
        {showNotificationToggle &&
          canSeeDispatch &&
          onNotificationToggle && (
            <div className="border-b border-gray-100 px-4 py-3 dark:border-slate-700">
              {isExpanded ? (
                // Expanded notification section
                <div className="space-y-2">
                  <Button
                    variant="ghost"
                    onClick={onNotificationToggle}
                    className="w-full justify-start rounded-lg p-3 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Bell className="h-5 w-5 text-slate-600" />
                        {newSamplesCount > 0 && (
                          <Badge className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center bg-red-500 p-0 text-xs text-white">
                            {newSamplesCount > 9 ? '9+' : newSamplesCount}
                          </Badge>
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          Notifications
                        </p>
                        {newSamplesCount > 0 && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {newSamplesCount} new sample
                            {newSamplesCount === 1 ? '' : 's'}
                          </p>
                        )}
                      </div>
                    </div>
                  </Button>

                  {newSamplesCount > 0 && (
                    <div className="pl-8">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={clearNewSamples}
                        className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                      >
                        Clear notifications
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                // Collapsed notification section
                <div className="flex justify-center">
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={onNotificationToggle}
                          className="relative hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Bell className="h-5 w-5 text-slate-600" />
                          {newSamplesCount > 0 && (
                            <Badge className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center bg-red-500 p-0 text-xs text-white">
                              {newSamplesCount > 9 ? '9+' : newSamplesCount}
                            </Badge>
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        {newSamplesCount > 0
                          ? `${newSamplesCount} new notification${newSamplesCount === 1 ? '' : 's'}`
                          : 'Notifications'}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}
            </div>
          )}

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto px-2 py-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const isStorePage = item.route === '/store-monitor'
              const showBadge = isStorePage && newSamplesCount > 0

              return (
                <li key={item.name}>
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link href={item.route} className="block">
                          <Button
                            variant="ghost"
                            className={cn(
                              'relative w-full justify-start text-left',
                              'hover:bg-blue-50/80 dark:hover:bg-blue-900/20',
                              'text-slate-700 dark:text-slate-300',
                              isExpanded ? 'px-4 py-3' : 'px-3 py-3',
                              'flex items-center gap-4',
                              pathname === item.route &&
                              'bg-blue-50 font-medium text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
                              !isExpanded && 'justify-center',
                            )}
                          >
                            <div className="relative">
                              {React.cloneElement(item.icon, {
                                size: isExpanded ? 22 : 24,
                                strokeWidth: 1.75,
                                className: cn(
                                  pathname === item.route && 'stroke-2',
                                ),
                              })}
                              {/* Show notification dot on icon when sidebar is collapsed */}
                              {showBadge && !isExpanded && (
                                <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-red-500 dark:border-slate-900"></div>
                              )}
                            </div>
                            {isExpanded && (
                              <div className="flex flex-1 items-center justify-between">
                                <span className="text-sm">{item.name}</span>
                                {showBadge && (
                                  <Badge className="h-5 bg-red-500 px-1.5 text-xs text-white">
                                    {newSamplesCount > 9
                                      ? '9+'
                                      : newSamplesCount}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </Button>
                        </Link>
                      </TooltipTrigger>
                      {!isExpanded && (
                        <TooltipContent side="right">
                          <div className="flex items-center space-x-2">
                            <span>{item.name}</span>
                            {showBadge && (
                              <Badge className="bg-red-500 text-xs text-white">
                                {newSamplesCount}
                              </Badge>
                            )}
                          </div>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </TooltipProvider>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* User Section */}
        <div className="mt-auto border-t p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 ring-2 ring-slate-200 dark:ring-slate-700">
              <AvatarImage src="https://picsum.photos/200/300" />
              <AvatarFallback>
                {userName?.charAt(0)?.toUpperCase() ||
                  userEmail?.charAt(0)?.toUpperCase() ||
                  'U'}
              </AvatarFallback>
            </Avatar>
            {isExpanded && (
              <div className="flex-1">
                <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                  {userName || userEmail}
                </p>
                <p className="mb-2 truncate text-xs text-slate-500 dark:text-slate-400">
                  {userRole
                    ? userRole.replace('_', ' ').toUpperCase()
                    : 'No Role'}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-1 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                  onClick={handleSignOut}
                >
                  <LogOut size={16} className="mr-2" />
                  <span className="text-xs">Sign out</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
