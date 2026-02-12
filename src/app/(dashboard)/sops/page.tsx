'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Plus, FileText, Search, Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { SOPCard } from '@/components/sops/SOPCard'
import { useToast } from '@/hooks/useToast'
import type { SOP, Department, SOPStatus } from '@/types/database'

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

interface SOPListResponse {
  data: SOP[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const STATUS_OPTIONS: Array<{ value: SOPStatus | ''; label: string }> = [
  { value: '', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'review', label: 'In Review' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
]

const SORT_OPTIONS = [
  { value: 'updated_at', label: 'Last Updated' },
  { value: 'created_at', label: 'Date Created' },
  { value: 'title', label: 'Title' },
]

export default function SOPsPage() {
  const { addToast } = useToast()

  const [sops, setSops] = useState<SOP[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 })

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<SOPStatus | ''>('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [sortBy, setSortBy] = useState('updated_at')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebouncedValue(searchQuery, 300)

  // Fetch departments for filter dropdown
  useEffect(() => {
    async function fetchDepartments() {
      try {
        const res = await fetch('/api/departments')
        if (res.ok) {
          const json = await res.json()
          setDepartments(json.departments ?? json.data ?? [])
        }
      } catch {
        // Departments are optional for filtering
      }
    }
    fetchDepartments()
  }, [])

  // Fetch SOPs
  const fetchSOPs = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (debouncedSearch) params.set('search', debouncedSearch)
      if (statusFilter) params.set('status', statusFilter)
      if (departmentFilter) params.set('department', departmentFilter)
      params.set('sortBy', sortBy)
      params.set('page', String(page))
      params.set('limit', '20')

      const res = await fetch(`/api/sops?${params.toString()}`)
      if (!res.ok) throw new Error('Failed to fetch SOPs')

      const json = await res.json() as Partial<SOPListResponse>
      setSops(json.data ?? [])
      setPagination(json.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 0 })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load SOPs'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, statusFilter, departmentFilter, sortBy, page, addToast])

  useEffect(() => {
    fetchSOPs()
  }, [fetchSOPs])

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, statusFilter, departmentFilter, sortBy])

  const hasFilters = searchQuery || statusFilter || departmentFilter
  const deptMap = new Map(departments.map((d) => [d.id, d]))

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('')
    setDepartmentFilter('')
    setPage(1)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">SOP Library</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {pagination.total} {pagination.total === 1 ? 'procedure' : 'procedures'}
          </p>
        </div>
        <Link
          href="/sops/new"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Create New SOP
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            placeholder="Search SOPs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as SOPStatus | '')}
          className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Department filter */}
        {departments.length > 0 && (
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
        )}

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="card" height={140} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && sops.length === 0 && !hasFilters && (
        <EmptyState
          icon={FileText}
          headline="Your SOP library is empty"
          description="Create your first Standard Operating Procedure to get started. You can record audio, upload documents, or paste text."
          actionLabel="Create Your First SOP"
          actionHref="/sops/new"
        />
      )}

      {/* No results for filters */}
      {!loading && sops.length === 0 && hasFilters && (
        <EmptyState
          icon={Filter}
          headline="No SOPs match your filters"
          description="Try adjusting your search or filter criteria."
          actionLabel="Clear Filters"
          onAction={clearFilters}
        />
      )}

      {/* SOP Grid */}
      {!loading && sops.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sops.map((sop) => (
            <SOPCard
              key={sop.id}
              sop={sop}
              department={sop.department_id ? deptMap.get(sop.department_id) ?? null : null}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-[var(--text-secondary)]">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
