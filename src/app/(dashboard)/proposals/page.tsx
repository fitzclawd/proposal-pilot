'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, FileText, Copy, Trash2, Edit, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Proposal } from '@/types'

type StatusFilter = 'all' | 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected'

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-gray-100 text-gray-700' },
  sent: { label: 'Sent', className: 'bg-blue-100 text-blue-700' },
  viewed: { label: 'Viewed', className: 'bg-yellow-100 text-yellow-700' },
  accepted: { label: 'Accepted', className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-700' },
}

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<StatusFilter>('all')

  useEffect(() => {
    loadProposals()
  }, [])

  async function loadProposals() {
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

  async function deleteProposal(id: string) {
    if (!confirm('Delete this proposal? This cannot be undone.')) return
    const res = await fetch(`/api/proposals/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setProposals((p) => p.filter((x) => x.id !== id))
      toast.success('Proposal deleted')
    } else {
      toast.error('Failed to delete')
    }
  }

  async function copyShareLink(token: string) {
    const url = `${window.location.origin}/share/${token}`
    await navigator.clipboard.writeText(url)
    toast.success('Share link copied!')
  }

  const filtered =
    filter === 'all' ? proposals : proposals.filter((p) => p.status === filter)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Proposals</h1>
          <p className="text-gray-500 mt-1">{proposals.length} total proposals</p>
        </div>
        <Link href="/proposals/new">
          <Button className="bg-indigo-600 hover:bg-indigo-700 gap-2">
            <Plus className="w-4 h-4" />
            New Proposal
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as StatusFilter)}>
        <TabsList className="bg-gray-100">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="draft">Draft</TabsTrigger>
          <TabsTrigger value="sent">Sent</TabsTrigger>
          <TabsTrigger value="accepted">Accepted</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
          <FileText className="w-14 h-14 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {filter === 'all' ? 'No proposals yet' : `No ${filter} proposals`}
          </h3>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            {filter === 'all'
              ? 'Create your first AI-powered proposal in seconds'
              : `You don't have any ${filter} proposals.`}
          </p>
          {filter === 'all' && (
            <Link href="/proposals/new">
              <Button className="bg-indigo-600 hover:bg-indigo-700 gap-2">
                <Plus className="w-4 h-4" />
                Create proposal
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  Client
                </th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                  Created
                </th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                  Views
                </th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((p) => {
                const s = statusConfig[p.status]
                return (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <Link
                        href={`/proposals/${p.id}`}
                        className="font-medium text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {p.title}
                      </Link>
                      {p.content?.total_amount ? (
                        <div className="text-sm text-gray-500">
                          ${p.content.total_amount.toLocaleString()}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell text-sm text-gray-500">
                      {p.client_name || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={`${s.className} border-0 text-xs`}>{s.label}</Badge>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell text-sm text-gray-500">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Eye className="w-3.5 h-3.5" />
                        {p.share_views || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/proposals/${p.id}`}>
                          <Button variant="ghost" size="icon" className="w-8 h-8 text-gray-400 hover:text-gray-600">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        {p.share_token && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8 text-gray-400 hover:text-gray-600"
                            onClick={() => copyShareLink(p.share_token!)}
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-gray-400 hover:text-red-500"
                          onClick={() => deleteProposal(p.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
