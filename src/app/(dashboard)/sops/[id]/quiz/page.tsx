'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { QuizView } from '@/components/sops/QuizView'
import { useToast } from '@/hooks/useToast'
import type { SOPOutput } from '@/types/database'
import type { QuizQuestion } from '@/types/sop'

export default function QuizPage() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()
  const sopId = params.id

  const [output, setOutput] = useState<SOPOutput | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  const fetchQuiz = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/sops/${sopId}/outputs?type=quiz`)
      if (!res.ok) throw new Error('Failed to fetch quiz')
      const json = await res.json()
      const outputs = json.data as SOPOutput[]
      if (outputs.length > 0) {
        setOutput(outputs[0])
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load quiz'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [sopId, addToast])

  useEffect(() => {
    fetchQuiz()
  }, [fetchQuiz])

  const handleGenerate = async () => {
    try {
      setGenerating(true)
      const res = await fetch(`/api/sops/${sopId}/outputs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outputType: 'quiz' }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to generate quiz')
      }
      const json = await res.json()
      setOutput(json.data as SOPOutput)
      addToast('Quiz generated successfully', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate quiz'
      addToast(message, 'error')
    } finally {
      setGenerating(false)
    }
  }

  const handleQuizComplete = async (
    score: number,
    answers: Array<{ questionId: string; selectedAnswer: string; isCorrect: boolean }>
  ) => {
    if (!output) return
    try {
      // Save quiz attempt via the Supabase client
      const getClient = async () => {
        const { getSupabaseBrowserClient } = await import('@/lib/supabase/client')
        return getSupabaseBrowserClient()
      }
      const supabase = await getClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('org_id')
        .eq('id', user.id)
        .single()

      if (!profile?.org_id) return

      await supabase.from('quiz_attempts').insert({
        sop_output_id: output.id,
        org_id: profile.org_id,
        user_id: user.id,
        score_percent: score,
        answers,
      })

      addToast(`Quiz completed! Score: ${score}%`, score >= 80 ? 'success' : 'info')
    } catch {
      addToast('Quiz completed but failed to save score', 'warning')
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={24} width="30%" />
        <Skeleton variant="card" height={400} />
      </div>
    )
  }

  const quizData = output?.content as { questions?: QuizQuestion[] } | undefined
  const questions = quizData?.questions

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Link
        href={`/sops/${sopId}`}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to SOP
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Training Quiz</h1>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleGenerate}
          loading={generating}
        >
          <RefreshCw className="h-4 w-4" />
          {output ? 'Regenerate' : 'Generate'}
        </Button>
      </div>

      {generating && (
        <div className="flex items-center justify-center gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-8">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
          <p className="text-sm text-[var(--text-secondary)]">Generating quiz questions from SOP content...</p>
        </div>
      )}

      {!generating && questions && questions.length > 0 && (
        <QuizView questions={questions} onComplete={handleQuizComplete} />
      )}

      {!generating && !questions && (
        <EmptyState
          icon={RefreshCw}
          headline="No quiz yet"
          description="Generate a training quiz from your SOP content to test team knowledge."
          actionLabel="Generate Quiz"
          onAction={handleGenerate}
        />
      )}
    </div>
  )
}
