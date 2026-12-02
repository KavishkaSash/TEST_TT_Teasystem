'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, ArrowRight, Save, Check } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'
import { Spinner } from '@/components/ui/spinner'
import { MATERIAL_TYPES, Vendor } from '@/app/lib/audit'
import { SupplierSelect } from '@/components/SupplierAudit/SupplierSelect'
import { MaterialMultiSelect } from '@/components/SupplierAudit/MaterialMultiSelect'
import { SupplierAuditLayout } from '@/components/SupplierAudit/SupplierAuditLayout'
import { AuditStepper } from '@/components/SupplierAudit/AuditStepper'
import { CertificateManagement } from '@/components/SupplierAudit/CertificateManagement'
import { AuditQuestions } from '@/components/SupplierAudit/AuditQuestions'
import { SupplierEvaluation } from '@/components/SupplierAudit/SupplierEvaluation'

// Define steps
const steps = [
  { id: 1, name: 'Supplier Info' },
  { id: 2, name: 'Certificates' },
  { id: 3, name: 'Questions' },
  { id: 4, name: 'Evaluation' },
]

const FormSchema = z.object({
  supplier: z.object(
    {
      id: z.string(),
      name: z.string(),
      email: z.string().optional().nullable(),
      phone: z.string().optional().nullable(),
      address: z.string().optional().nullable(),
    },
    { required_error: 'Supplier is required' },
  ),
  address: z.string().optional(),
  contactPerson: z.string().min(1, 'Contact person is required'),
  destination: z.string().min(1, 'Destination is required'),
  contactDetails: z.string().min(1, 'Contact details are required'),
  email: z
    .string()
    .email('Invalid email')
    .optional()
    .or(z.literal(''))
    .transform((v) => v || undefined),
  materialTypes: z
    .array(z.string())
    .min(1, 'Select at least one material type'),
  comments: z.string().optional(),

  // Certificate schema
  certificates: z
    .array(
      z.object({
        certificateId: z.string().min(1, 'Certificate is required'),
        certificateName: z.string().min(1, 'Certificate name is required'),
        expiryDate: z.date({ required_error: 'Expiry date is required' }),
        attachmentUrl: z.string().min(1, 'Attachment is required'),
        attachmentType: z.enum(['upload', 'camera']),
      }),
    )
    .optional()
    .default([]),

  // Questions schema - dynamically validated based on visible questions
  questions: z
    .record(
      z.object({
        answer: z.enum(['yes', 'no', 'na'], {
          required_error: 'Answer is required',
        }),
      }),
    )
    .optional()
    .default({}),

  // Evaluation schema
  evaluation: z.record(
    z.object({
      rating: z.string().min(1, 'Rating is required'),
    }),
  ),

  creditTerm: z.number().min(0).default(30),
  evaluationNotes: z.string().optional(),
})

type FormValues = z.infer<typeof FormSchema>

export default function NewAuditPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [stepsStatus, setStepsStatus] = useState(
    steps.map((step) => ({
      ...step,
      completed: false,
      current: step.id === 1,
    })),
  )

  const methods = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    mode: 'onChange',
    defaultValues: {
      supplier: undefined as any,
      address: '',
      contactPerson: '',
      destination: '',
      contactDetails: '',
      email: '',
      materialTypes: [],
      comments: '',
      certificates: [],
      questions: {},
      evaluation: {},
      creditTerm: 30,
      evaluationNotes: '',
    },
  })

  const {
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors, isValid },
  } = methods

  const selectedSupplier = watch('supplier')

  // Auto-populate Address + Email/Phone when supplier changes
  useEffect(() => {
    if (!selectedSupplier) return
    setValue('address', selectedSupplier.address || '')
    if (selectedSupplier.email) setValue('email', selectedSupplier.email)
    if (selectedSupplier.phone)
      setValue('contactDetails', selectedSupplier.phone)
  }, [selectedSupplier, setValue])

  // Handle step change
  const handleStepChange = async (stepId: number) => {
    // Only allow going back or to completed steps
    if (
      stepId < currentStep ||
      stepsStatus.find((s) => s.id === stepId)?.completed
    ) {
      setCurrentStep(stepId)
      updateStepStatus(stepId)
    }
  }

  // Update steps status
  const updateStepStatus = (newCurrentStep: number) => {
    setStepsStatus((prev) =>
      prev.map((step) => ({
        ...step,
        current: step.id === newCurrentStep,
      })),
    )
  }

  // Handle next button click
  const handleNext = async () => {
    let fieldsToValidate: string[] = []

    // Determine fields to validate based on current step
    switch (currentStep) {
      case 1:
        fieldsToValidate = [
          'supplier',
          'contactPerson',
          'destination',
          'contactDetails',
          'materialTypes',
        ]
        break
      case 2:
        // Validate certificates if any exist
        if (watch('certificates')?.length > 0) {
          fieldsToValidate = ['certificates']
        }
        break
      case 3:
        fieldsToValidate = ['questions']
        break
      case 4:
        fieldsToValidate = ['evaluation']
        break
    }

    // Validate required fields for current step
    const isStepValid = await trigger(fieldsToValidate as any)

    if (isStepValid) {
      // Mark current step as completed
      setStepsStatus((prev) =>
        prev.map((step) => ({
          ...step,
          completed: step.id === currentStep ? true : step.completed,
          current: step.id === currentStep + 1,
        })),
      )

      // Move to next step if not on last step
      if (currentStep < steps.length) {
        setCurrentStep((prev) => prev + 1)
      }
    } else {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      })
    }
  }

  // Handle previous button click
  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1)
      updateStepStatus(currentStep - 1)
    }
  }

  const onSubmit = (values: FormValues) => {
    // No automatic creation - user will handle this themselves
    console.log('Form values ready for submission:', values)

    toast({
      title: 'Form Completed',
      description:
        'You have completed all steps. You can now handle the submission manually.',
      variant: 'default',
      duration: 5000,
    })
  }

  // Render current step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <>
            <Card className="mb-3 overflow-hidden rounded-lg border border-gray-100 shadow-md">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 px-4 pb-2 pt-3">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-indigo-800">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-80"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  Supplier Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 divide-y divide-gray-100 px-4 py-3">
                {/* Supplier select with improved styling */}
                <div className="pb-3">
                  <Label className="mb-1.5 block text-xs font-medium text-gray-700">
                    Supplier Name *
                  </Label>
                  <div className="relative max-w-full">
                    <SupplierSelect
                      value={selectedSupplier || null}
                      onChange={(v) => {
                        if (v) {
                          setValue('supplier', v, { shouldValidate: true })
                        }
                      }}
                      placeholder="Search supplier…"
                    />
                    {errors.supplier && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10"></circle>
                          <line x1="12" y1="8" x2="12" y2="12"></line>
                          <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                        {String(errors.supplier.message)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Contact information - improved grid layout */}
                <div className="pt-3">
                  <div className="grid grid-cols-1 gap-y-3">
                    <div>
                      <Label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="flex-shrink-0 text-indigo-600"
                        >
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                          <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        Contact Person *
                      </Label>
                      <Input
                        placeholder="Name"
                        className="h-8 w-full rounded-md border-gray-200 px-3 py-1 text-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                        {...methods.register('contactPerson')}
                      />
                      {errors.contactPerson && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                          </svg>
                          {errors.contactPerson.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="flex-shrink-0 text-indigo-600"
                        >
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                        </svg>
                        Contact Details *
                      </Label>
                      <Input
                        placeholder="Phone"
                        className="h-8 w-full rounded-md border-gray-200 px-3 py-1 text-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                        {...methods.register('contactDetails')}
                      />
                      {errors.contactDetails && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                          </svg>
                          {errors.contactDetails.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="flex-shrink-0 text-indigo-600"
                        >
                          <path d="M20 9v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9"></path>
                          <path d="M9 22V12h6v10M2 10.6L12 2l10 8.6"></path>
                        </svg>
                        Destination *
                      </Label>
                      <Input
                        placeholder="Destination"
                        className="h-8 w-full rounded-md border-gray-200 px-3 py-1 text-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                        {...methods.register('destination')}
                      />
                      {errors.destination && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                          </svg>
                          {errors.destination.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="flex-shrink-0 text-indigo-600"
                        >
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                          <polyline points="22,6 12,13 2,6"></polyline>
                        </svg>
                        Email
                      </Label>
                      <Input
                        type="email"
                        placeholder="Email"
                        className="h-8 w-full rounded-md border-gray-200 px-3 py-1 text-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                        {...methods.register('email')}
                      />
                      {errors.email && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                          </svg>
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3">
                    <Label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="flex-shrink-0 text-indigo-600"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                      Address
                    </Label>
                    <Textarea
                      placeholder="Full address details"
                      className="h-16 min-h-0 resize-none rounded-md border-gray-200 px-3 py-1.5 text-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                      {...methods.register('address')}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mb-3 overflow-hidden rounded-lg border border-gray-100 shadow-md">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 px-4 pb-2 pt-3">
                <CardTitle className="flex items-center gap-2 text-sm font-medium text-indigo-800">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-80"
                  >
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                  </svg>
                  Materials & Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-4 py-3">
                <div>
                  <Label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="flex-shrink-0 text-indigo-600"
                    >
                      <path d="M9 11V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5"></path>
                      <rect x="7" y="11" width="10" height="10" rx="2"></rect>
                    </svg>
                    Material Types *
                  </Label>
                  <div className="rounded-md bg-white">
                    <MaterialMultiSelect
                      value={watch('materialTypes')}
                      onChange={(vals) =>
                        setValue('materialTypes', vals, {
                          shouldValidate: true,
                        })
                      }
                    />
                  </div>
                  {errors.materialTypes && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-red-600">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                      </svg>
                      {errors.materialTypes.message as string}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="flex-shrink-0 text-indigo-600"
                    >
                      <path d="M14 3v4a1 1 0 0 0 1 1h4"></path>
                      <path d="M17 21h-10a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"></path>
                      <line x1="9" y1="9" x2="10" y2="9"></line>
                      <line x1="9" y1="13" x2="15" y2="13"></line>
                      <line x1="9" y1="17" x2="15" y2="17"></line>
                    </svg>
                    Additional Notes
                  </Label>
                  <Textarea
                    {...methods.register('comments')}
                    placeholder="Any additional comments or special requirements..."
                    className="h-16 min-h-0 resize-none rounded-md border-gray-200 px-3 py-1.5 text-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                  />
                </div>
              </CardContent>
            </Card>
          </>
        )
      case 2:
        return <CertificateManagement />
      case 3:
        return <AuditQuestions />
      case 4:
        return <SupplierEvaluation />
      default:
        return null
    }
  }

  return (
    <SupplierAuditLayout>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="relative w-full">
          {/* Stepper */}
          <div className="sticky top-0 z-10 mb-1 w-full overflow-x-auto rounded border-b bg-background p-1 shadow-sm">
            <AuditStepper
              steps={stepsStatus}
              onStepChange={handleStepChange}
              className="mb-0"
            />
          </div>

          {/* Content container with horizontal scroll */}
          <div className="mx-auto max-w-full overflow-visible px-2 py-1 pb-16 md:container sm:px-2 sm:py-2 md:max-w-3xl md:pb-20 lg:max-w-4xl xl:max-w-5xl">
            {/* Current step content */}
            {renderStepContent()}
          </div>

          {/* Navigation buttons */}
          <div className="sticky bottom-0 mt-2 flex items-center justify-between rounded border-t bg-background/95 p-2 shadow-sm backdrop-blur-sm md:mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={
                currentStep === 1
                  ? () => router.push('/supplier-audit')
                  : handlePrevious
              }
              className="h-8 rounded-full px-2 text-xs"
            >
              <ArrowLeft className="mr-1 h-3 w-3" />
              <span>{currentStep === 1 ? 'Cancel' : 'Back'}</span>
            </Button>

            <div className="mx-1 flex-1 text-center md:mx-2">
              <span className="xs:inline-block hidden text-[10px] text-muted-foreground md:text-xs">
                {currentStep} / {steps.length}
              </span>
            </div>

            {currentStep < steps.length ? (
              <Button
                type="button"
                onClick={handleNext}
                className="h-8 rounded-full bg-primary px-2 text-xs"
              >
                <span>Next</span>
                <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="h-8 rounded-full bg-green-600 px-2 text-xs hover:bg-green-700"
              >
                <Check className="mr-1 h-3 w-3" />
                <span>Complete</span>
              </Button>
            )}
          </div>
        </form>
      </FormProvider>
    </SupplierAuditLayout>
  )
}
