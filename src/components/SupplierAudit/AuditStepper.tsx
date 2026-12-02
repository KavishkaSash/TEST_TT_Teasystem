'use client'

import { cn } from '@/lib/utils'
import { Check, ChevronRight } from 'lucide-react'

interface Step {
  id: number
  name: string
  description?: string
  completed: boolean
  current: boolean
}

interface AuditStepperProps {
  steps: Step[]
  onStepChange?: (step: number) => void
  className?: string
}

export function AuditStepper({
  steps,
  onStepChange,
  className,
}: AuditStepperProps) {
  return (
    <div
      className={cn(
        'hide-scrollbar w-full overflow-x-auto px-1 py-1.5',
        className,
      )}
    >
      <nav aria-label="Progress" className="mx-auto">
        <ol role="list" className="flex min-w-max items-center gap-1 px-1">
          {steps.map((step, stepIdx) => (
            <li key={step.id} className="flex items-center">
              {step.completed ? (
                <div
                  onClick={() => onStepChange?.(step.id)}
                  className={cn(
                    'group flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary sm:h-8 sm:w-8',
                    onStepChange && 'cursor-pointer hover:bg-primary/90',
                  )}
                >
                  <Check
                    className="h-3 w-3 text-white sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                  <span className="sr-only">{step.name}</span>
                </div>
              ) : step.current ? (
                <div
                  className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary sm:h-8 sm:w-8"
                  aria-current="step"
                >
                  <span className="text-[10px] font-medium text-primary sm:text-xs">
                    {step.id}
                  </span>
                  <span className="sr-only">{step.name}</span>
                </div>
              ) : (
                <div
                  onClick={() => onStepChange?.(step.id)}
                  className={cn(
                    'group flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/25 sm:h-8 sm:w-8',
                    onStepChange &&
                      'cursor-pointer hover:border-muted-foreground/50',
                  )}
                >
                  <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">
                    {step.id}
                  </span>
                  <span className="sr-only">{step.name}</span>
                </div>
              )}

              <div className="ml-1 min-w-0 flex-1">
                <div
                  onClick={() => onStepChange?.(step.id)}
                  className={cn(
                    'truncate text-[10px] font-medium sm:text-xs',
                    step.current ? 'text-foreground' : 'text-muted-foreground',
                    onStepChange && 'cursor-pointer hover:text-foreground',
                  )}
                >
                  {step.name}
                </div>
              </div>

              {stepIdx !== steps.length - 1 && (
                <ChevronRight
                  className="xs:block ml-0.5 hidden h-3 w-3 text-muted-foreground sm:ml-1 sm:h-4 sm:w-4"
                  aria-hidden="true"
                />
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}
