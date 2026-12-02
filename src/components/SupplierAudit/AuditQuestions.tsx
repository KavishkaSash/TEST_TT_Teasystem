'use client'

import * as React from 'react'
import { useFormContext } from 'react-hook-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ThumbsUp, ThumbsDown } from 'lucide-react'

/** Keep data local & tiny */
const auditQuestions = [
  {
    id: 'q1',
    question: 'Is the production facility clean and organized?',
    category: 'Facility',
  },
  {
    id: 'q2',
    question: 'Are there appropriate safety measures in place?',
    category: 'Safety',
  },
  {
    id: 'q3',
    question: 'Is there a quality control process in place?',
    category: 'Quality',
  },
  {
    id: 'q4',
    question: 'Are all employees properly trained?',
    category: 'Training',
  },
  {
    id: 'q5',
    question: 'Is there a system for tracking and managing inventory?',
    category: 'Inventory',
  },
  {
    id: 'q6',
    question: 'Is there documentation of all processes?',
    category: 'Documentation',
  },
  {
    id: 'q7',
    question: 'Are environmental sustainability practices followed?',
    category: 'Environment',
  },
  {
    id: 'q8',
    question: 'Is there a system for handling customer complaints?',
    category: 'Customer Service',
  },
]

export function AuditQuestions() {
  const {
    setValue,
    watch,
    formState: { errors },
  } = useFormContext()
  const categories = React.useMemo(
    () => Array.from(new Set(auditQuestions.map((q) => q.category))),
    [],
  )

  // Current question being answered
  const [activeQuestionId, setActiveQuestionId] = React.useState<string | null>(
    null,
  )

  // Find active question's data
  const activeQuestion = React.useMemo(() => {
    if (!activeQuestionId) return null
    return auditQuestions.find((q) => q.id === activeQuestionId) || null
  }, [activeQuestionId])

  // Handle answer selection from the app bar
  const handleAnswer = (questionId: string, answer: string) => {
    setValue(`questions.${questionId}.answer`, answer, { shouldValidate: true })
    // Auto-advance to next unanswered question
    const allQuestions = auditQuestions.map((q) => q.id)
    const currentIndex = allQuestions.indexOf(questionId)

    if (currentIndex < allQuestions.length - 1) {
      // Move to next question
      setActiveQuestionId(allQuestions[currentIndex + 1])
    } else {
      // Last question, clear active
      setActiveQuestionId(null)
    }
  }

  // Set first question as active if none is active
  React.useEffect(() => {
    if (!activeQuestionId && auditQuestions.length > 0) {
      setActiveQuestionId(auditQuestions[0].id)
    }
  }, [activeQuestionId])

  return (
    <Card className="mb-4 shadow-sm">
      <CardHeader className="border-b px-3 pb-1 pt-2">
        <CardTitle className="text-sm font-medium">Audit Questions</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 px-2 py-2 pb-16">
        {categories.map((category) => (
          <section key={category} className="space-y-2">
            {/* Category header */}
            <h3 className="sticky top-0 z-10 rounded bg-background/95 px-2 py-1 text-xs font-medium text-muted-foreground backdrop-blur supports-[backdrop-filter]:bg-background/60">
              {category}
            </h3>

            {/* Questions in this category */}
            <ul className="space-y-2">
              {auditQuestions
                .filter((q) => q.category === category)
                .map((q) => {
                  const current = watch(`questions.${q.id}.answer`) || ''
                  const hasError =
                    typeof errors.questions === 'object' &&
                    errors.questions !== null &&
                    q.id in (errors.questions as Record<string, any>) &&
                    (errors.questions as Record<string, any>)[q.id]?.answer

                  const isActive = activeQuestionId === q.id

                  return (
                    <li
                      key={q.id}
                      className={`rounded-md border p-2 ${isActive ? 'border-primary/60 bg-primary/5' : 'border-muted/40'} ${current ? 'bg-muted/5' : ''}`}
                      onClick={() => setActiveQuestionId(q.id)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Label
                          htmlFor={`${q.id}-group`}
                          className="flex-1 text-xs leading-tight"
                        >
                          {q.question}
                        </Label>

                        {current && (
                          <div
                            className={`rounded-full px-2 py-0.5 text-xs ${current === 'yes' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                          >
                            {current === 'yes' ? 'Yes' : 'No'}
                          </div>
                        )}
                      </div>

                      {hasError && (
                        <p className="mt-1 text-[11px] text-destructive">
                          Select an answer
                        </p>
                      )}
                    </li>
                  )
                })}
            </ul>
          </section>
        ))}
      </CardContent>

      {/* Mobile App Bar - Fixed at bottom */}
      {activeQuestion && (
        <div className="fixed bottom-0 left-0 right-0 z-20 flex h-14 items-center justify-between border-t bg-background px-4 shadow-md">
          <div className="max-w-[60%] truncate text-xs font-medium">
            {activeQuestion.question}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleAnswer(activeQuestion.id, 'yes')}
              className="flex h-8 w-12 items-center justify-center rounded-full bg-green-500 text-xs text-white"
            >
              <ThumbsUp className="mr-1 h-3.5 w-3.5" />
              Yes
            </button>
            <button
              onClick={() => handleAnswer(activeQuestion.id, 'no')}
              className="flex h-8 w-12 items-center justify-center rounded-full bg-red-500 text-xs text-white"
            >
              <ThumbsDown className="mr-1 h-3.5 w-3.5" />
              No
            </button>
          </div>
        </div>
      )}
    </Card>
  )
}
