"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Clock } from "lucide-react"

interface TimePickerProps {
    value?: string // Format: "HH:MM"
    onChange: (time: string) => void
    disabled?: boolean
    placeholder?: string
    className?: string
    is12Hour?: boolean // Whether to display in 12-hour format with AM/PM
}

export function TimePicker({
    value = "",
    onChange,
    disabled = false,
    placeholder = "Select time",
    className,
    is12Hour = false
}: TimePickerProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [hours, setHours] = useState(9)
    const [minutes, setMinutes] = useState(0)
    const [period, setPeriod] = useState<'AM' | 'PM'>('AM')
    const [isSelectingHours, setIsSelectingHours] = useState(true)

    // Parse value when component mounts or value changes
    useEffect(() => {
        if (value) {
            const [hourStr, minuteStr] = value.split(':')
            const hour24 = parseInt(hourStr, 10)
            const minute = parseInt(minuteStr, 10)

            if (is12Hour) {
                const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24
                const newPeriod = hour24 >= 12 ? 'PM' : 'AM'
                setHours(hour12)
                setPeriod(newPeriod)
            } else {
                setHours(hour24)
            }
            setMinutes(minute)
        }
    }, [value, is12Hour])

    const formatDisplayTime = () => {
        if (!value) return placeholder

        const [hourStr, minuteStr] = value.split(':')
        const hour24 = parseInt(hourStr, 10)
        const minute = parseInt(minuteStr, 10)

        if (is12Hour) {
            const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24
            const period = hour24 >= 12 ? 'PM' : 'AM'
            return `${hour12}:${minuteStr} ${period}`
        }

        return `${hourStr}:${minuteStr}`
    }

    const updateTime = () => {
        let finalHour = hours

        if (is12Hour) {
            if (period === 'AM' && hours === 12) {
                finalHour = 0
            } else if (period === 'PM' && hours !== 12) {
                finalHour = hours + 12
            }
        }

        const timeString = `${finalHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
        onChange(timeString)
        setIsOpen(false)
    }

    // Create clock face for hours or minutes
    const ClockFace = ({ type }: { type: 'hours' | 'minutes' }) => {
        const radius = 80
        const centerX = radius + 20
        const centerY = radius + 20
        const numbers = type === 'hours' ?
            (is12Hour ? Array.from({ length: 12 }, (_, i) => i + 1) : Array.from({ length: 24 }, (_, i) => i)) :
            Array.from({ length: 12 }, (_, i) => i * 5)

        const handleClick = (num: number) => {
            if (type === 'hours') {
                setHours(num)
                setIsSelectingHours(false) // Switch to minutes after selecting hours
            } else {
                setMinutes(num)
                updateTime() // Auto-apply when minutes are selected
            }
        }

        const isSelected = (num: number) => {
            return type === 'hours' ? num === hours : num === minutes
        }

        return (
            <div className="relative" style={{ width: (radius + 20) * 2, height: (radius + 20) * 2 }}>
                <svg
                    width={(radius + 20) * 2}
                    height={(radius + 20) * 2}
                    className="absolute inset-0"
                >
                    {/* Clock circle */}
                    <circle
                        cx={centerX}
                        cy={centerY}
                        r={radius}
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="2"
                    />

                    {/* Hour markers */}
                    {numbers.map((num, index) => {
                        const angle = (index * (360 / numbers.length) - 90) * (Math.PI / 180)
                        const x = centerX + (radius - 25) * Math.cos(angle)
                        const y = centerY + (radius - 25) * Math.sin(angle)

                        return (
                            <g key={num}>
                                <circle
                                    cx={x}
                                    cy={y}
                                    r="16"
                                    fill={isSelected(num) ? "#3b82f6" : "#f9fafb"}
                                    stroke={isSelected(num) ? "#3b82f6" : "#d1d5db"}
                                    strokeWidth="1"
                                    className="cursor-pointer hover:fill-gray-100"
                                    onClick={() => handleClick(num)}
                                />
                                <text
                                    x={x}
                                    y={y}
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    className={`text-xs font-medium cursor-pointer ${isSelected(num) ? "fill-white" : "fill-gray-700"
                                        }`}
                                    onClick={() => handleClick(num)}
                                >
                                    {num.toString().padStart(2, '0')}
                                </text>
                            </g>
                        )
                    })}

                    {/* Center dot */}
                    <circle
                        cx={centerX}
                        cy={centerY}
                        r="3"
                        fill="#6b7280"
                    />

                    {/* Hand pointing to selected value */}
                    {(() => {
                        const selectedValue = type === 'hours' ? hours : minutes
                        const selectedIndex = numbers.findIndex(n => n === selectedValue)
                        if (selectedIndex >= 0) {
                            const angle = (selectedIndex * (360 / numbers.length) - 90) * (Math.PI / 180)
                            const handX = centerX + (radius - 25) * Math.cos(angle)
                            const handY = centerY + (radius - 25) * Math.sin(angle)

                            return (
                                <line
                                    x1={centerX}
                                    y1={centerY}
                                    x2={handX}
                                    y2={handY}
                                    stroke="#3b82f6"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            )
                        }
                        return null
                    })()}
                </svg>
            </div>
        )
    }

    const quickTimeButtons = [
        { label: "9:00 AM", value: "09:00" },
        { label: "12:00 PM", value: "12:00" },
        { label: "2:00 PM", value: "14:00" },
        { label: "5:00 PM", value: "17:00" },
    ]

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "w-full justify-start text-left font-normal h-8 text-sm border-gray-300",
                        !value && "text-muted-foreground",
                        className
                    )}
                    disabled={disabled}
                >
                    <Clock className="mr-2 h-3 w-3" />
                    {formatDisplayTime()}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4" align="start">
                <div className="space-y-4">
                    {/* Time Display */}
                    <div className="text-center">
                        <div className="text-2xl font-mono font-bold text-gray-800">
                            {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}
                            {is12Hour && <span className="text-lg ml-2">{period}</span>}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                            {isSelectingHours ? 'Select hour' : 'Select minutes'}
                        </div>
                    </div>

                    {/* Time Selection Toggle */}
                    <div className="flex justify-center space-x-2">
                        <Button
                            variant={isSelectingHours ? 'default' : 'ghost'}
                            size="sm"
                            className="px-4"
                            onClick={() => setIsSelectingHours(true)}
                        >
                            Hours
                        </Button>
                        <Button
                            variant={!isSelectingHours ? 'default' : 'ghost'}
                            size="sm"
                            className="px-4"
                            onClick={() => setIsSelectingHours(false)}
                        >
                            Minutes
                        </Button>
                    </div>

                    {/* Clock Face */}
                    <div className="flex justify-center">
                        <ClockFace type={isSelectingHours ? 'hours' : 'minutes'} />
                    </div>

                    {/* AM/PM Toggle for 12-hour format */}
                    {is12Hour && (
                        <div className="flex justify-center space-x-2">
                            <Button
                                variant={period === 'AM' ? 'default' : 'ghost'}
                                size="sm"
                                className="px-6"
                                onClick={() => setPeriod('AM')}
                            >
                                AM
                            </Button>
                            <Button
                                variant={period === 'PM' ? 'default' : 'ghost'}
                                size="sm"
                                className="px-6"
                                onClick={() => setPeriod('PM')}
                            >
                                PM
                            </Button>
                        </div>
                    )}

                    {/* Quick Time Selection */}
                    <div>
                        <div className="text-xs font-medium text-gray-700 mb-2 text-center">Quick Select</div>
                        <div className="grid grid-cols-2 gap-2">
                            {quickTimeButtons.map((time) => (
                                <Button
                                    key={time.value}
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={() => {
                                        onChange(time.value)
                                        setIsOpen(false)
                                    }}
                                >
                                    {time.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-2 pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 h-8 text-xs"
                            onClick={() => setIsOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            className="flex-1 h-8 text-xs"
                            onClick={updateTime}
                        >
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}