'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, FileText, TrendingUp, CheckCircle, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import type { Proposal } from '@/types'

const statusConfig = {
  draft: { label: 'Draft', className: 'bg-gray-100 text-gray-700' },
  sent: { label: 'Sent', className: 'bg-blue-100 text-blue-700' },
  viewed: { label: 'Viewed', className: 'bg-yellow-100 text-yellow-700' },
  accepted: { label: 'Accepted', className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-700' },
}

export default function DashboardPage() {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/proposals')
        if (res.ok) {
          const data = await res.json()
          setProposals(data)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const now = new Date()
  const thisMonth = proposals.filter((p) => {
    const d = new Date(p.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const sentThisMonth = thisMonth.filter((p) => p.status !== 'draft').length
  const accepted = proposals.filter((p) => p.status === 'accepted')
  const acceptanceRate =
    proposals.length > 0 ? Math.round((accepted.length / proposals.length) * 100) : 0
  const totalValue = accepted.reduce(
    (sum, p) => sum + (p.content?.total_amount || 0),
    0
  )

  const stats = [
    {
      title: 'Total Proposals',
      value: proposals.length,
      icon: FileText,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      title: 'Sent This Month',
      value: sentThisMonth,
      icon: TrendingUp,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Acceptance Rate',
      value: `${acceptanceRate}%`,
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Total Value Won',
      value: totalValue > 0 ? `$${totalValue.toLocaleString()}` : '$0',
      icon: DollarSign,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
  ]

  const recent = proposals.slice(0, 5)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Your proposal pipeline at a glance</p>
        </div>
        <Link href="/proposals/new">
          <Button className="bg-indigo-600 hover:bg-indigo-700 gap-2">
            <Plus className="w-4 h-4" />
            New Proposal
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ title, value, icon: Icon, color, bg }) => (
          <Card key={title} className="border border-gray-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">{title}</CardTitle>
              <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Proposals */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-gray-900">Recent Proposals</CardTitle>
          <Link href="/proposals">
            <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 text-sm">
              View all
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-base font-medium text-gray-900 mb-1">No proposals yet</h3>
              <p className="text-sm text-gray-500 mb-6">
                Create your first AI-powered proposal in seconds
              </p>
              <Link href="/proposals/new">
                <Button className="bg-indigo-600 hover:bg-indigo-700 gap-2">
                  <Plus className="w-4 h-4" />
                  Create proposal
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recent.map((p) => {
                const s = statusConfig[p.status]
                return (
                  <Link
                    key={p.id}
                    href={`/proposals/${p.id}`}
                    className="flex items-center gap-4 py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{p.title}</div>
                      <div className="text-sm text-gray-500">
                        {p.client_name || 'No client'} ·{' '}
                        {new Date(p.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {p.content?.total_amount ? (
                        <span className="text-sm font-semibold text-gray-700">
                          ${p.content.total_amount.toLocaleString()}
                        </span>
                      ) : null}
                      <Badge className={`${s.className} border-0 text-xs`}>{s.label}</Badge>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
