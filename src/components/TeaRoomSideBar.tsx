'use client'
import React, { useState } from 'react'
import {
  ShoppingCart,
  FileText,
  PieChart,
  ListCheck,
  LogOut,
  FileChartColumn,
  Snowflake,
  LeafIcon,
  ChevronLeft,
  ChevronRight,
  PanelRightClose,
  PanelRightOpen,
  IndentDecrease,
  Menu,
  Store,
  LeafyGreen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { motion } from 'framer-motion'
import ThemeToggle from './ThemeToggle'
import { useUser } from '@/app/contexts/UserContext'

const TeaRoomSidebar: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false)
  const pathname = usePathname() ?? ''
  const { userEmail, userName } = useUser()

  const handleExpand = (expanded: boolean) => {
    setIsExpanded(expanded)
  }

  const handleSignOut = async () => {
    window.location.assign('/api/auth/logout')
  }

  const menuItems = [
    { name: 'Dashboard', icon: <PieChart />, route: '/dashboard' },
    { name: 'Blend Creation', icon: <FileText />, route: '/create' },
    { name: 'Allocation', icon: <ListCheck />, route: '/allocate' },
    { name: 'Tea', icon: <LeafIcon />, route: '/teaInfo' },
    {
      name: 'Blends',
      icon: <FileChartColumn />,
      route: '/blendview',
    },
    {
          name: 'Store',
          icon: <Store />,
          route: '/store-monitor',
        },
  ]

  return (
    <div
      className={cn(
        'flex h-full flex-col border-r transition-all duration-200 ease-in-out',
        'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900',
        isExpanded ? 'w-64' : 'w-16',
      )}
    >
      <div className="flex justify-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleExpand(!isExpanded)}
          className="h-10 w-10 hover:bg-slate-200 dark:hover:bg-slate-800"
        >
          {isExpanded ? (
            <IndentDecrease className="h-8 w-8 text-slate-600 dark:text-slate-400" />
          ) : (
            <Menu className="h-8 w-8 text-slate-600 dark:text-slate-400" />
          )}
        </Button>
      </div>

      <div className="mb-8 flex flex-col items-center p-4">
        <motion.span
          className={cn(
            'font-bold tracking-wide transition-all duration-300',
            'text-slate-800 dark:text-slate-200',
            isExpanded ? 'text-xl' : 'text-sm opacity-80',
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {isExpanded ? 'Tea Management' : 'TM'}
        </motion.span>
        <div className="mt-4">
          <ThemeToggle />
        </div>
      </div>

      <nav className="flex-1 px-2">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.name}>
              <Link href={item.route} className="block">
                <Button
                  variant="ghost"
                  className={cn(
                    'w-full justify-start rounded-lg text-left transition-colors',
                    'hover:bg-slate-200 dark:hover:bg-slate-800',
                    'text-slate-800 dark:text-slate-200',
                    isExpanded ? 'my-5 px-2 py-7' : 'my-5 px-2 py-7',
                    'flex items-center',
                    pathname === item.route && 'bg-slate-200 dark:bg-slate-800',
                  )}
                >
                  <span
                    className={cn(
                      'flex items-center',
                      isExpanded ? 'mr-3' : 'mr-0',
                    )}
                  >
                    {item.icon}
                  </span>
                  {isExpanded && <span>{item.name}</span>}
                </Button>
              </Link>
            </li>
          ))}

          {/* <li>
              <Button
                variant="ghost"
                onClick={handleSnowfallToggle}
                className={cn(
                  'w-full justify-start rounded-lg text-left transition-colors',
                  'hover:bg-slate-200 dark:hover:bg-slate-800',
                  'text-slate-800 dark:text-slate-200',
                  isExpanded ? 'my-5 px-2 py-7' : 'my-5 px-2 py-7',
                  'flex items-center',
                )}
              >
                <span
                  className={cn(
                    'flex items-center',
                    isExpanded ? 'mr-3' : 'mr-0',
                  )}
                >
                  <LeafyGreen
                    className={
                      isSnowfallEnabled
                        ? 'text-blue-400'
                        : 'text-slate-400 dark:text-slate-600'
                    }
                  />
                </span>
                {isExpanded && (
                  <span>
                    {isSnowfallEnabled ? 'Disable Snow' : 'Enable Snow'}
                  </span>
                )}
              </Button>
            </li> */}
        </ul>
      </nav>

      <div className="flex flex-col items-center justify-center ">
        <Avatar className="mb-2 h-10 w-10">
          <AvatarImage
            src="https://picsum.photos/200/300"
            alt="User Avatar"
          />
          <AvatarFallback>
            {userName?.charAt(0).toUpperCase() ||
              userEmail?.charAt(0).toUpperCase() ||
              'U'}
          </AvatarFallback>
        </Avatar>
        {isExpanded && (
          <>
            <span className="mb-2 text-sm text-slate-600 dark:text-slate-400">
              {userEmail || 'Loading...'}
            </span>
            <Button
              variant="destructive"
              className="mt-2 flex w-full items-center justify-center bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700"
              onClick={handleSignOut}
            >
              <LogOut className="mr-2" size={16} />
              Logout
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

export default TeaRoomSidebar
