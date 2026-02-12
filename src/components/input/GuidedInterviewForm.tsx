'use client'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { GuidedQuestionCard } from '@/components/input/GuidedQuestionCard'
import type { GuidedQuestion } from '@/components/input/GuidedQuestionCard'
import type { Department } from '@/types/database'

// ============================================================
// Constants
// ============================================================

const STORAGE_KEY = 'sopforge_guided_draft'

function buildQuestions(departments: Department[]): GuidedQuestion[] {
  const departmentOptions = departments.map((d) => ({
    value: d.id,
    label: d.name,
  }))

  return [
    {
      id: 'processName',
      question: 'What is this process called?',
      helperText: 'Give the process a clear, descriptive name. This will become the title of your SOP.',
      type: 'text',
    },
    {
      id: 'department',
      question: 'Which department does this belong to?',
      helperText: 'Select the department that owns this process. This helps with organization and access.',
      type: departmentOptions.length > 0 ? 'select' : 'text',
      options: departmentOptions.length > 0 ? departmentOptions : undefined,
    },
    {
      id: 'trigger',
      question: 'What triggers this process? What event starts it?',
      helperText: 'Describe the event, request, or condition that initiates this process. For example: "A new employee accepts an offer" or "A customer submits a return request."',
      type: 'textarea',
      rows: 4,
    },
    {
      id: 'roles',
      question: 'Who is involved? List all roles.',
      helperText: 'List every person or role involved in the process. Include who does each part, who approves, and who needs to be informed.',
      type: 'textarea',
      rows: 4,
    },
    {
      id: 'steps',
      question: 'Walk through the process step by step. This is the most important part.',
      helperText: 'Describe each step in order, from start to finish. Include as much detail as possible. Do not worry about formatting - just get everything down.',
      type: 'textarea',
      rows: 8,
    },
    {
      id: 'tools',
      question: 'What tools or systems are used?',
      helperText: 'List all software, tools, equipment, or systems used during this process. For example: Salesforce, Google Sheets, a specific machine, etc.',
      type: 'textarea',
      rows: 4,
    },
    {
      id: 'mistakes',
      question: 'What are the most common mistakes or things that go wrong?',
      helperText: 'Describe typical errors, pitfalls, or issues that occur. This helps create better warnings and quality checks in the SOP.',
      type: 'textarea',
      rows: 4,
    },
    {
      id: 'success',
      question: 'How do you know the process was done correctly? What does success look like?',
      helperText: 'Describe the expected outcome, quality criteria, or verification steps that confirm the process was completed properly.',
      type: 'textarea',
      rows: 4,
    },
    {
      id: 'exceptions',
      question: 'Are there any exceptions or special cases?',
      helperText: 'Describe scenarios where the normal process does not apply, or where different steps are needed. Include edge cases and workarounds.',
      type: 'textarea',
      rows: 4,
    },
    {
      id: 'frequency',
      question: 'How often is this done, and who owns this process?',
      helperText: 'Include how frequently this process runs (daily, weekly, as-needed, etc.) and who is ultimately responsible for maintaining it.',
      type: 'textarea',
      rows: 4,
    },
  ]
}

// ============================================================
// Props
// ============================================================

export interface GuidedInterviewFormProps {
  onSubmit: (data: {
    answers: Record<string, string>
    processName: string
    department: string
  }) => Promise<void>
  departments: Department[]
}

// ============================================================
// Component
// ============================================================

function GuidedInterviewForm({ onSubmit, departments }: GuidedInterviewFormProps) {
  const questions = buildQuestions(departments)
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Restore draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const draft = JSON.parse(saved) as { answers: Record<string, string>; step: number }
        if (draft.answers) setAnswers(draft.answers)
        if (typeof draft.step === 'number' && draft.step >= 0 && draft.step < questions.length) {
          setCurrentStep(draft.step)
        }
      }
    } catch {
      // Ignore parse errors
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Save draft to localStorage on each change
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ answers, step: currentStep }),
      )
    } catch {
      // Ignore storage errors
    }
  }, [answers, currentStep])

  const currentQuestion = questions[currentStep]
  const currentAnswer = answers[currentQuestion.id] ?? ''
  const isLastStep = currentStep === questions.length - 1
  const isFirstStep = currentStep === 0

  const handleAnswerChange = useCallback(
    (value: string) => {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }))
    },
    [currentQuestion.id],
  )

  const handleNext = useCallback(() => {
    if (!isLastStep) {
      setCurrentStep((prev) => prev + 1)
    }
  }, [isLastStep])

  const handleBack = useCallback(() => {
    if (!isFirstStep) {
      setCurrentStep((prev) => prev - 1)
    }
  }, [isFirstStep])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Allow Enter to go to next for text inputs (not textareas)
      if (
        e.key === 'Enter' &&
        !e.shiftKey &&
        currentQuestion.type === 'text' &&
        !isLastStep
      ) {
        e.preventDefault()
        handleNext()
      }
    },
    [currentQuestion.type, isLastStep, handleNext],
  )

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await onSubmit({
        answers,
        processName: answers.processName ?? '',
        department: answers.department ?? '',
      })
      // Clear draft on successful submission
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Ignore
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const progressPercent = ((currentStep + 1) / questions.length) * 100

  return (
    <div className="flex min-h-[60vh] flex-col" onKeyDown={handleKeyDown}>
      {/* Progress bar at top */}
      <div className="mb-8">
        <ProgressBar value={progressPercent} max={100} />
      </div>

      {/* Question card */}
      <div className="flex flex-1 items-start justify-center">
        <GuidedQuestionCard
          question={currentQuestion}
          answer={currentAnswer}
          onAnswerChange={handleAnswerChange}
          questionNumber={currentStep + 1}
          totalQuestions={questions.length}
        />
      </div>

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={handleBack}
          disabled={isFirstStep || isSubmitting}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        {isLastStep ? (
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={handleSubmit}
            loading={isSubmitting}
            disabled={!answers.processName?.trim() || !answers.steps?.trim()}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              'Generate SOP'
            )}
          </Button>
        ) : (
          <Button type="button" variant="primary" onClick={handleNext}>
            Next
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}

export { GuidedInterviewForm }
