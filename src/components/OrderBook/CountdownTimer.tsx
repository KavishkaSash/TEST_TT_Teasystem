import React, { useState, useEffect } from 'react'

interface CountdownTimerProps {
  orderDate?: string | null // vessel date (optional)
  createdDate: string // sales contract created date (required)
  shipmentStatus?: "confirmed" | "draft" | "planning" | "cancelled" | "completed"
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  isOverdue: boolean
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ 
  orderDate, 
  createdDate, 
  shipmentStatus = 'planning' 
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOverdue: false,
  })

  useEffect(() => {
    const calculateTimeLeft = (): TimeLeft => {
      const now = new Date().getTime()
      let targetDate: number

      // If vessel date (orderDate) is provided, use it
      // Otherwise, use created date + 6 weeks
      if (orderDate && orderDate.trim() !== '') {
        targetDate = new Date(orderDate).getTime()
      } else {
        const created = new Date(createdDate)
        // Add 6 weeks (42 days) to created date
        created.setDate(created.getDate() + 42)
        targetDate = created.getTime()
      }

      const difference = targetDate - now
      const isOverdue = difference < 0
      const absDifference = Math.abs(difference)

      if (absDifference > 0) {
        return {
          days: Math.floor(absDifference / (1000 * 60 * 60 * 24)),
          hours: Math.floor(
            (absDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
          ),
          minutes: Math.floor((absDifference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((absDifference % (1000 * 60)) / 1000),
          isOverdue,
        }
      }

      return { days: 0, hours: 0, minutes: 0, seconds: 0, isOverdue: false }
    }

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)

    setTimeLeft(calculateTimeLeft())

    return () => clearInterval(timer)
  }, [orderDate, createdDate])

  // Check if shipment is in planning/draft stage for overdue display
  const isPlanningOrDraft = shipmentStatus === 'planning' || shipmentStatus === 'draft'
  const showOverdue = timeLeft.isOverdue && isPlanningOrDraft

  return (
    <div>
      <div>
        <h1 className="font-semibold">
          Remaining Days to Shipment:

        </h1>
      </div>
      <div className={`count-down-main flex w-full items-start justify-center gap-0 border-2 p-1 ${
        showOverdue ? 'border-red-500' : 'border-[#875A7B]'
      }`}>
        <div className="timer w-10">
          <div>
            <h3 className={`countdown-element days font-manrope text-center text-xl font-semibold ${
              showOverdue ? 'text-red-600' : 'text-indigo-600'
            }`}>
              {showOverdue ? '-' : ''}{timeLeft.days.toString().padStart(2, '0')}
            </h3>
          </div>
          <p className="mt-0 w-full text-center text-[10px] font-semibold text-gray-900">
            days
          </p>
        </div>
        <h3 className="font-manrope text-xl font-semibold text-gray-900">:</h3>
        <div className="timer w-10">
          <div>
            <h3 className={`countdown-element hours font-manrope text-center text-xl font-semibold ${
              showOverdue ? 'text-red-600' : 'text-indigo-600'
            }`}>
              {showOverdue ? '-' : ''}{timeLeft.hours.toString().padStart(2, '0')}
            </h3>
          </div>
          <p className="mt-0 w-full text-center text-[10px] font-semibold text-gray-900">
            hours
          </p>
        </div>
        <h3 className="font-manrope text-xl font-semibold text-gray-900">:</h3>
        <div className="timer w-10">
          <div>
            <h3 className={`countdown-element minutes font-manrope text-center text-xl font-semibold ${
              showOverdue ? 'text-red-600' : 'text-indigo-600'
            }`}>
              {showOverdue ? '-' : ''}{timeLeft.minutes.toString().padStart(2, '0')}
            </h3>
          </div>
          <p className="mt-0 w-full text-center text-[10px] font-semibold text-gray-900">
            minutes
          </p>
        </div>
        <h3 className="font-manrope text-xl font-semibold text-gray-900">:</h3>
        <div className="timer w-10">
          <div>
            <h3 className={`countdown-element seconds font-manrope text-center text-xl font-semibold ${
              showOverdue ? 'text-red-600' : 'text-indigo-600'
            }`}>
              {showOverdue ? '-' : ''}{timeLeft.seconds.toString().padStart(2, '0')}
            </h3>
          </div>
          <p className="mt-0 w-full text-center text-[10px] font-semibold text-gray-900">
            seconds
          </p>
        </div>
      </div>
    
    </div>
  )
}

export default CountdownTimer