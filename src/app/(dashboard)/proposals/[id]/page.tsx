'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Loader2,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Save,
  Copy,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import type { Proposal, ProposalContent, PricingRow, ProposalSection, Profile } from '@/types'
import { createClient } from '@/lib/supabase/client'

const statusConfig: Record<string, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-gray-100 text-gray-700' },
  sent: { label: 'Sent', className: 'bg-blue-100 text-blue-700' },
  viewed: { label: 'Viewed', className: 'bg-yellow-100 text-yellow-700' },
  accepted: { label: 'Accepted', className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-700' },
}

export default function ProposalEditPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [proposal, setProposal] = useState<Proposal | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [status, setStatus] = useState<Proposal['status']>('draft')
  const [sections, setSections] = useState<ProposalSection[]>([])
  const [pricingRows, setPricingRows] = useState<PricingRow[]>([])
  const [currency, setCurrency] = useState('USD')
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        const [propRes, profileData] = await Promise.all([
          fetch(`/api/proposals/${id}`),
          user
            ? supabase.from('profiles').select('*').eq('id', user.id).single()
            : Promise.resolve({ data: null }),
        ])

        if (!propRes.ok) {
          toast.error('Proposal not found')
          router.push('/proposals')
          return
        }

        const p: Proposal = await propRes.json()
        setProposal(p)
        setTitle(p.title)
        setClientName(p.client_name || '')
        setClientEmail(p.client_email || '')
        setStatus(p.status)
        setSections(p.content?.sections || [])
        setPricingRows(p.content?.pricing_table || [])
        setCurrency(p.content?.currency || 'USD')
        if (p.content?.sections?.[0]) setExpandedSection(p.content.sections[0].id)
        if (profileData.data) setProfile(profileData.data)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, router])

  function updateSection(sid: string, content: string) {
    setSections((s) => s.map((sec) => (sec.id === sid ? { ...sec, content } : sec)))
  }

  function updatePricingRow(idx: number, field: keyof PricingRow, value: string | number) {
    setPricingRows((rows) => {
      const updated = [...rows]
      updated[idx] = { ...updated[idx], [field]: value }
      if (field === 'quantity' || field === 'rate') {
        updated[idx].amount = Number(updated[idx].quantity) * Number(updated[idx].rate)
      }
      return updated
    })
  }

  function addPricingRow() {
    setPricingRows((r) => [
      ...r,
      {
        description: '',
        quantity: 1,
        unit: 'hour',
        rate: profile?.default_hourly_rate || 150,
        amount: profile?.default_hourly_rate || 150,
      },
    ])
  }

  function removePricingRow(idx: number) {
    setPricingRows((r) => r.filter((_, i) => i !== idx))
  }

  const totalAmount = pricingRows.reduce((sum, r) => sum + (r.amount || 0), 0)

  async function handleSave() {
    setSaving(true)
    try {
      const content: ProposalContent = {
        sections,
        pricing_table: pricingRows,
        total_amount: totalAmount,
        currency,
      }
      const res = await fetch(`/api/proposals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          client_name: clientName,
          client_email: clientEmail,
          status,
          content,
        }),
      })
      if (!res.ok) throw new Error('Save failed')
      toast.success('Proposal saved')
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function copyShareLink() {
    if (!proposal?.share_token) return
    const url = `${window.location.origin}/share/${proposal.share_token}`
    await navigator.clipboard.writeText(url)
    toast.success('Share link copied!')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    )
  }

  if (!proposal) return null

  const s = statusConfig[status]
  const shareUrl = proposal.share_token
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/share/${proposal.share_token}`
    : null

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 truncate">{title || 'Edit Proposal'}</h1>
          <div className="flex items-center gap-3 mt-1">
            <Badge className={`${s.className} border-0 text-xs`}>{s.label}</Badge>
            {proposal.share_views > 0 && (
              <span className="text-xs text-gray-500">{proposal.share_views} views</span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {proposal.share_token && (
            <Button variant="outline" size="sm" onClick={copyShareLink} className="gap-2">
              <Copy className="w-4 h-4" />
              Copy link
            </Button>
          )}
          {shareUrl && (
            <a href={shareUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="gap-2">
                <ExternalLink className="w-4 h-4" />
                Preview
              </Button>
            </a>
          )}
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 gap-2"
            onClick={handleSave}
            disabled={saving}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <Save className="w-4 h-4" />
            Save
          </Button>
        </div>
      </div>

      {/* Meta */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Proposal details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-medium"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Client name</Label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Acme Corp"
              />
            </div>
            <div className="space-y-2">
              <Label>Client email</Label>
              <Input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@acme.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as Proposal['status'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="viewed">Viewed</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Share link */}
      {shareUrl && (
        <Card className="border border-indigo-200 bg-indigo-50 shadow-sm">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-indigo-700 mb-1">Share link</div>
                <div className="text-sm text-indigo-600 font-mono truncate">{shareUrl}</div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={copyShareLink}
                className="border-indigo-300 text-indigo-600 hover:bg-indigo-100 flex-shrink-0"
              >
                <Copy className="w-4 h-4 mr-1.5" />
                Copy
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sections */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Sections</h2>
        {sections.map((section) => (
          <Card key={section.id} className="border border-gray-200 shadow-sm overflow-hidden">
            <button
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
              onClick={() =>
                setExpandedSection(expandedSection === section.id ? null : section.id)
              }
            >
              <span className="font-semibold text-gray-900">{section.title}</span>
              {expandedSection === section.id ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </button>
            {expandedSection === section.id && (
              <div className="px-5 pb-5 border-t border-gray-100">
                <Textarea
                  value={section.content}
                  onChange={(e) => updateSection(section.id, e.target.value)}
                  rows={8}
                  className="mt-3 text-sm resize-none"
                />
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Pricing table */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Pricing Table</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {pricingRows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left pb-2 text-gray-500 font-medium">Description</th>
                    <th className="text-right pb-2 text-gray-500 font-medium w-16">Qty</th>
                    <th className="text-left pb-2 text-gray-500 font-medium w-20 pl-2">Unit</th>
                    <th className="text-right pb-2 text-gray-500 font-medium w-20">Rate</th>
                    <th className="text-right pb-2 text-gray-500 font-medium w-20">Amount</th>
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pricingRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 pr-2">
                        <Input
                          value={row.description}
                          onChange={(e) => updatePricingRow(idx, 'description', e.target.value)}
                          className="h-8 text-sm"
                        />
                      </td>
                      <td className="py-2 px-1">
                        <Input
                          type="number"
                          value={row.quantity}
                          onChange={(e) => updatePricingRow(idx, 'quantity', Number(e.target.value))}
                          className="h-8 text-sm text-right w-16"
                          min={0}
                        />
                      </td>
                      <td className="py-2 px-1">
                        <Input
                          value={row.unit}
                          onChange={(e) => updatePricingRow(idx, 'unit', e.target.value)}
                          className="h-8 text-sm w-20"
                        />
                      </td>
                      <td className="py-2 px-1">
                        <Input
                          type="number"
                          value={row.rate}
                          onChange={(e) => updatePricingRow(idx, 'rate', Number(e.target.value))}
                          className="h-8 text-sm text-right w-20"
                          min={0}
                        />
                      </td>
                      <td className="py-2 pl-2 text-right font-medium text-gray-700">
                        ${(row.amount || 0).toLocaleString()}
                      </td>
                      <td className="py-2 pl-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-gray-400 hover:text-red-500"
                          onClick={() => removePricingRow(idx)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-200">
                    <td colSpan={4} className="pt-3 text-right font-bold text-gray-900 pr-2">
                      Total
                    </td>
                    <td className="pt-3 text-right font-bold text-indigo-600 text-base">
                      ${totalAmount.toLocaleString()} {currency}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={addPricingRow}
            className="gap-2 text-indigo-600 border-indigo-200 hover:bg-indigo-50"
          >
            <Plus className="w-4 h-4" />
            Add line item
          </Button>
        </CardContent>
      </Card>

      <div className="pb-6">
        <Button
          className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 font-semibold gap-2"
          onClick={handleSave}
          disabled={saving}
        >
          {saving && <Loader2 className="w-5 h-5 animate-spin" />}
          <Save className="w-5 h-5" />
          Save all changes
        </Button>
      </div>
    </div>
  )
}
