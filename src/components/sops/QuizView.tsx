'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, RotateCcw, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { QuizQuestion } from '@/types/sop';

interface QuizViewProps {
  questions: QuizQuestion[];
  onComplete: (
    score: number,
    answers: Array<{ questionId: string; selectedAnswer: string; isCorrect: boolean }>
  ) => void;
  mode?: 'take' | 'review';
  previousAnswers?: Array<{ questionId: string; selectedAnswer: string; isCorrect: boolean }>;
}

function getTypeBadgeVariant(type: QuizQuestion['type']): 'info' | 'warning' | 'default' {
  switch (type) {
    case 'multiple_choice':
      return 'info';
    case 'true_false':
      return 'warning';
    case 'scenario':
      return 'default';
  }
}

function getTypeLabel(type: QuizQuestion['type']): string {
  switch (type) {
    case 'multiple_choice':
      return 'Multiple Choice';
    case 'true_false':
      return 'True / False';
    case 'scenario':
      return 'Scenario';
  }
}

export function QuizView({ questions, onComplete, mode = 'take', previousAnswers }: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Map<string, string>>(new Map());
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'take' | 'review'>(mode);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const currentSelection = currentQuestion ? selectedAnswers.get(currentQuestion.id) : undefined;

  function handleSelectAnswer(questionId: string, answer: string) {
    setSelectedAnswers((prev) => {
      const next = new Map(prev);
      next.set(questionId, answer);
      return next;
    });
  }

  function handleNext() {
    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
    }
  }

  function handleSubmit() {
    const results = questions.map((q) => {
      const selected = selectedAnswers.get(q.id) ?? '';
      return {
        questionId: q.id,
        selectedAnswer: selected,
        isCorrect: selected === q.correctAnswer,
      };
    });

    const correct = results.filter((r) => r.isCorrect).length;
    const calculatedScore = Math.round((correct / questions.length) * 100);

    setScore(calculatedScore);
    setSubmitted(true);
    onComplete(calculatedScore, results);
  }

  function handleRetake() {
    setCurrentIndex(0);
    setSelectedAnswers(new Map());
    setSubmitted(false);
    setScore(null);
    setViewMode('take');
  }

  function handleReview() {
    setViewMode('review');
  }

  // ---------- Review Mode ----------
  if (viewMode === 'review') {
    const answers = previousAnswers ?? questions.map((q) => {
      const selected = selectedAnswers.get(q.id) ?? '';
      return {
        questionId: q.id,
        selectedAnswer: selected,
        isCorrect: selected === q.correctAnswer,
      };
    });

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">Quiz Review</h3>
          <Button variant="secondary" size="sm" onClick={handleRetake}>
            <RotateCcw className="h-4 w-4" />
            Retake Quiz
          </Button>
        </div>

        <div className="space-y-4">
          {questions.map((question, idx) => {
            const userAnswer = answers.find((a) => a.questionId === question.id);

            return (
              <Card key={question.id} padding="md">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-[var(--text-primary)]">
                      {idx + 1}. {question.question}
                    </p>
                    <Badge variant={getTypeBadgeVariant(question.type)} size="sm">
                      {getTypeLabel(question.type)}
                    </Badge>
                  </div>

                  <ul className="space-y-2">
                    {question.options.map((option) => {
                      const isCorrect = option === question.correctAnswer;
                      const isUserAnswer = userAnswer?.selectedAnswer === option;
                      const isWrong = isUserAnswer && !isCorrect;

                      return (
                        <li
                          key={option}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                            isCorrect
                              ? 'bg-green-50 dark:bg-green-900/20'
                              : isWrong
                                ? 'bg-red-50 dark:bg-red-900/20'
                                : 'bg-[var(--bg-secondary)]'
                          }`}
                        >
                          {isCorrect && (
                            <CheckCircle className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                          )}
                          {isWrong && (
                            <XCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                          )}
                          {!isCorrect && !isWrong && (
                            <span className="h-4 w-4 shrink-0" />
                          )}
                          <span
                            className={`${
                              isCorrect
                                ? 'font-medium text-green-700 dark:text-green-300'
                                : isWrong
                                  ? 'font-medium text-red-700 dark:text-red-300'
                                  : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {option}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {question.explanation && (
                    <p className="ml-4 text-sm italic text-[var(--text-secondary)]">
                      {question.explanation}
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------- Results Summary (after submit) ----------
  if (submitted && score !== null) {
    const correct = questions.filter(
      (q) => selectedAnswers.get(q.id) === q.correctAnswer
    ).length;
    const percent = score;
    const scoreColor =
      percent >= 80
        ? 'text-green-600 dark:text-green-400'
        : percent >= 60
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-red-600 dark:text-red-400';

    return (
      <Card padding="lg">
        <div className="flex flex-col items-center space-y-6 text-center">
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">Quiz Complete</h3>

          <p className={`text-3xl font-bold ${scoreColor}`}>
            {correct}/{questions.length} ({percent}%)
          </p>

          <p className="text-sm text-[var(--text-secondary)]">
            {percent >= 80
              ? 'Great job! You have a strong understanding of this material.'
              : percent >= 60
                ? 'Good effort. Review the missed questions to strengthen your knowledge.'
                : 'Consider reviewing the material and trying again.'}
          </p>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleReview}>
              <BookOpen className="h-4 w-4" />
              Review Answers
            </Button>
            <Button variant="primary" onClick={handleRetake}>
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // ---------- Take Mode ----------
  if (!currentQuestion) return null;

  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-[var(--text-secondary)]">
          <span>
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <ProgressBar value={progress} size="sm" color="brand" />
      </div>

      <Card padding="md">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg font-medium text-[var(--text-primary)]">
              {currentQuestion.question}
            </p>
            <Badge variant={getTypeBadgeVariant(currentQuestion.type)} size="sm">
              {getTypeLabel(currentQuestion.type)}
            </Badge>
          </div>

          <fieldset className="space-y-2">
            <legend className="sr-only">Select your answer</legend>
            {currentQuestion.options.map((option) => {
              const isSelected = currentSelection === option;

              return (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors ${
                    isSelected
                      ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-900/20'
                      : 'border-[var(--border-primary)] bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option}
                    checked={isSelected}
                    onChange={() => handleSelectAnswer(currentQuestion.id, option)}
                    className="h-4 w-4 text-brand-500 accent-brand-500"
                  />
                  <span className="text-[var(--text-primary)]">{option}</span>
                </label>
              );
            })}
          </fieldset>
        </div>
      </Card>

      <div className="flex justify-end">
        {isLastQuestion ? (
          <Button
            variant="primary"
            disabled={!currentSelection}
            onClick={handleSubmit}
          >
            Submit Quiz
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={!currentSelection}
            onClick={handleNext}
          >
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
