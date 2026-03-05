'use client'

import { useState, useEffect } from 'react'
import { Loader2, Plus, X, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Profile } from '@/types'

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [fullName, setFullName] = useState('')
  const [brandColor, setBrandColor] = useState('#6366f1')
  const [hourlyRate, setHourlyRate] = useState(150)
  const [services, setServices] = useState<string[]>([])
  const [newService, setNewService] = useState('')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) {
        setProfile(data)
        setFullName(data.full_name || '')
        setBrandColor(data.brand_color || '#6366f1')
        setHourlyRate(data.default_hourly_rate || 150)
        setServices(data.services || [])
      }
      setLoading(false)
    }
    load()
  }, [])

  function addService(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && newService.trim()) {
      e.preventDefault()
      const trimmed = newService.trim()
      if (!services.includes(trimmed)) {
        setServices([...services, trimmed])
      }
      setNewService('')
    }
  }

  function removeService(s: string) {
    setServices(services.filter((x) => x !== s))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          brand_color: brandColor,
          default_hourly_rate: hourlyRate,
          services,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error
      toast.success('Settings saved!')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Your profile and proposal defaults</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile */}
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
            <CardDescription>This info appears on your proposals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full-name">Full name</Label>
              <Input
                id="full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Smith"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={profile?.email || ''} disabled className="h-10 bg-gray-50" />
            </div>
          </CardContent>
        </Card>

        {/* Brand */}
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Brand</CardTitle>
            <CardDescription>Customize how your proposals look</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="brand-color">Brand color</Label>
              <div className="flex items-center gap-3">
                <input
                  id="brand-color"
                  type="color"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="w-12 h-10 rounded-lg border border-gray-200 cursor-pointer p-1"
                />
                <Input
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="h-10 font-mono w-36"
                  placeholder="#6366f1"
                />
                <div
                  className="w-10 h-10 rounded-lg border border-gray-200"
                  style={{ backgroundColor: brandColor }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Proposal defaults */}
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Proposal defaults</CardTitle>
            <CardDescription>Used when generating proposals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hourly-rate">Default hourly rate ($)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  $
                </span>
                <Input
                  id="hourly-rate"
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="h-10 pl-7"
                  min={0}
                />
              </div>
              <p className="text-xs text-gray-400">AI uses this to price proposals</p>
            </div>

            <div className="space-y-2">
              <Label>Services you offer</Label>
              <div className="flex flex-wrap gap-2 min-h-10 p-2 border border-gray-200 rounded-lg bg-white">
                {services.map((s) => (
                  <span
                    key={s}
                    className="flex items-center gap-1 bg-indigo-100 text-indigo-700 text-sm px-2.5 py-1 rounded-full font-medium"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() => removeService(s)}
                      className="ml-0.5 text-indigo-500 hover:text-indigo-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <Input
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  onKeyDown={addService}
                  placeholder="Type and press Enter..."
                  className="flex-1 min-w-32 h-7 border-0 shadow-none focus-visible:ring-0 text-sm p-0"
                />
              </div>
              <p className="text-xs text-gray-400">
                Press Enter to add a service (e.g. &quot;React development&quot;, &quot;UX design&quot;)
              </p>
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          disabled={saving}
          className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 font-semibold gap-2"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save settings
        </Button>
      </form>
    </div>
  )
}
