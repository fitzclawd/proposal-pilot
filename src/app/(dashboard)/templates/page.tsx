'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Library, Plus, ArrowRight, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import type { Template } from '@/types'

const categoryConfig: Record<string, { label: string; color: string }> = {
  'web-dev': { label: 'Web Dev', color: 'bg-blue-100 text-blue-700' },
  design: { label: 'Design', color: 'bg-pink-100 text-pink-700' },
  consulting: { label: 'Consulting', color: 'bg-violet-100 text-violet-700' },
  marketing: { label: 'Marketing', color: 'bg-orange-100 text-orange-700' },
  custom: { label: 'Custom', color: 'bg-gray-100 text-gray-700' },
}

const categoryFilters = ['all', 'web-dev', 'design', 'consulting', 'marketing', 'custom']

export default function TemplatesPage() {
  const router = useRouter()
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/templates')
        if (res.ok) setTemplates(await res.json())
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  function useTemplate(template: Template) {
    router.push(`/proposals/new?templateId=${template.id}&category=${template.category}`)
  }

  const filtered =
    filter === 'all' ? templates : templates.filter((t) => t.category === filter)
  const builtin = filtered.filter((t) => t.is_builtin)
  const custom = filtered.filter((t) => !t.is_builtin)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
          <p className="text-gray-500 mt-1">Start with a template, then let AI fill it out</p>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {categoryFilters.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              filter === cat
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
            }`}
          >
            {cat === 'all' ? 'All' : categoryConfig[cat]?.label || cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Built-in templates */}
          {builtin.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                Built-in templates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {builtin.map((template) => {
                  const cat = categoryConfig[template.category]
                  return (
                    <Card
                      key={template.id}
                      className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow group"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <Badge className={`${cat?.color} border-0 text-xs mb-2`}>
                              {cat?.label || template.category}
                            </Badge>
                            <CardTitle className="text-base text-gray-900">{template.name}</CardTitle>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {template.description && (
                          <p className="text-sm text-gray-500">{template.description}</p>
                        )}
                        <div className="text-xs text-gray-400">
                          {template.content?.sections?.length || 0} sections
                        </div>
                        <Button
                          className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2"
                          onClick={() => useTemplate(template)}
                        >
                          Use template
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}

          {/* Custom templates */}
          {custom.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                <Library className="w-4 h-4 text-indigo-500" />
                Your templates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {custom.map((template) => {
                  const cat = categoryConfig[template.category]
                  return (
                    <Card
                      key={template.id}
                      className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <Badge className={`${cat?.color} border-0 text-xs mb-2`}>
                              {cat?.label || template.category}
                            </Badge>
                            <CardTitle className="text-base text-gray-900">{template.name}</CardTitle>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {template.description && (
                          <p className="text-sm text-gray-500">{template.description}</p>
                        )}
                        <div className="text-xs text-gray-400">
                          {template.content?.sections?.length || 0} sections
                        </div>
                        <Button
                          className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2"
                          onClick={() => useTemplate(template)}
                        >
                          Use template
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}

          {/* Empty state */}
          {builtin.length === 0 && custom.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
              <Library className="w-14 h-14 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No templates found</h3>
              <p className="text-gray-500 text-sm">
                {filter === 'all'
                  ? 'Templates will appear here once loaded.'
                  : `No ${categoryConfig[filter]?.label || filter} templates available.`}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
