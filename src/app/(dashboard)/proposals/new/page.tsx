'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, Loader2, Plus, Trash2, ChevronDown, ChevronUp, Save, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Template, ProposalContent, PricingRow, ProposalSection, Profile } from '@/types'

export default function NewProposalPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [templates, setTemplates] = useState<Template[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)

  // Step 1 fields
  const [brief, setBrief] = useState('')
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [templateCategory, setTemplateCategory] = useState('')
  const [generating, setGenerating] = useState(false)

  // Step 2 fields
  const [title, setTitle] = useState('')
  const [sections, setSections] = useState<ProposalSection[]>([])
  const [pricingRows, setPricingRows] = useState<PricingRow[]>([])
  const [currency, setCurrency] = useState('USD')
  const [expandedSection, setExpandedSection] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const [templatesRes, profileData] = await Promise.all([
        fetch('/api/templates'),
        supabase.from('profiles').select('*').eq('id', user.id).single(),
      ])

      if (templatesRes.ok) setTemplates(await templatesRes.json())
      if (profileData.data) setProfile(profileData.data)
    }
    load()
  }, [])

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (!brief.trim()) {
      toast.error('Please enter a brief')
      return
    }
    setGenerating(true)
    try {
      const res = await fetch('/api/proposals/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief, templateCategory, clientName, profile }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Generation failed')
      }
      const data: ProposalContent & { title: string } = await res.json()
      setTitle(data.title || 'New Proposal')
      setSections(data.sections || [])
      setPricingRows(data.pricing_table || [])
      setCurrency(data.currency || 'USD')
      if (data.sections?.[0]) setExpandedSection(data.sections[0].id)
      setStep(2)
      toast.success('Proposal generated!')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  function updateSection(id: string, content: string) {
    setSections((s) => s.map((sec) => (sec.id === id ? { ...sec, content } : sec)))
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
      { description: '', quantity: 1, unit: 'hour', rate: profile?.default_hourly_rate || 150, amount: profile?.default_hourly_rate || 150 },
    ])
  }

  function removePricingRow(idx: number) {
    setPricingRows((r) => r.filter((_, i) => i !== idx))
  }

  const totalAmount = pricingRows.reduce((sum, r) => sum + (r.amount || 0), 0)

  async function handleSave(sendAfter = false) {
    setSaving(true)
    try {
      const content: ProposalContent = {
        sections,
        pricing_table: pricingRows,
        total_amount: totalAmount,
        currency,
      }
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          client_name: clientName,
          client_email: clientEmail,
          raw_brief: brief,
          content,
          status: sendAfter ? 'sent' : 'draft',
        }),
      })
      if (!res.ok) throw new Error('Failed to save')
      const proposal = await res.json()
      toast.success(sendAfter ? 'Proposal saved and marked as sent!' : 'Proposal saved!')
      router.push(`/proposals/${proposal.id}`)
    } catch {
      toast.error('Failed to save proposal')
    } finally {
      setSaving(false)
    }
  }

  if (step === 1) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Proposal</h1>
          <p className="text-gray-500 mt-1">Paste your brief and let AI do the heavy lifting</p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-5">
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Client details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client-name">Client name</Label>
                  <Input
                    id="client-name"
                    placeholder="Acme Corp"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="client-email">Client email</Label>
                  <Input
                    id="client-email"
                    type="email"
                    placeholder="client@acme.com"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Template category</Label>
                <Select value={templateCategory} onValueChange={setTemplateCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a category (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="web-dev">Web Development</SelectItem>
                    <SelectItem value="design">Design</SelectItem>
                    <SelectItem value="consulting">Consulting</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Your brief</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Paste your client brief, email thread, meeting notes, or bullet points here...

Example: 'We need a full redesign of our e-commerce checkout flow. Current conversion is 1.8%, goal is 3%+. React frontend, existing Node.js API. Timeline: 4 weeks. Budget: $8-12k.'"
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                rows={10}
                className="resize-none text-sm"
                required
              />
              <p className="text-xs text-gray-400 mt-2">
                The more detail you provide, the better your proposal will be.
              </p>
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 font-semibold text-base gap-2"
            disabled={generating}
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating your proposal...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate proposal with AI
              </>
            )}
          </Button>
        </form>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Proposal</h1>
          <p className="text-gray-500 mt-1">Review and refine your AI-generated proposal</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <Save className="w-4 h-4 mr-2" />
            Save draft
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 gap-2"
            onClick={() => handleSave(true)}
            disabled={saving}
          >
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <Share2 className="w-4 h-4" />
            Save & send
          </Button>
        </div>
      </div>

      {/* Title */}
      <Card className="border border-gray-200 shadow-sm">
        <CardContent className="pt-5">
          <Label htmlFor="title" className="text-sm font-semibold">
            Proposal title
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-2 text-base font-medium"
          />
        </CardContent>
      </Card>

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
                  placeholder={`Enter ${section.title.toLowerCase()} content...`}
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
                          placeholder="Service description"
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
                          placeholder="hrs"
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

      {/* Footer actions */}
      <div className="flex gap-3 pb-6">
        <Button variant="outline" onClick={() => handleSave(false)} disabled={saving} className="flex-1">
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          <Save className="w-4 h-4 mr-2" />
          Save as draft
        </Button>
        <Button
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 gap-2"
          onClick={() => handleSave(true)}
          disabled={saving}
        >
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          <Share2 className="w-4 h-4" />
          Save & mark as sent
        </Button>
      </div>
    </div>
  )
}
