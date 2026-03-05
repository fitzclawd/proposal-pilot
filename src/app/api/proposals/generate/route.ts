import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { brief, templateCategory, clientName, profile } = await req.json()
  if (!brief?.trim()) return NextResponse.json({ error: 'Brief is required' }, { status: 400 })

  const systemPrompt = `You are an expert freelance proposal writer. Generate professional, persuasive client proposals based on briefs.

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation, no code blocks):
{
  "title": "Project title derived from the brief",
  "sections": [
    {
      "id": "executive_summary",
      "title": "Executive Summary",
      "content": "2-3 sentences summarizing the engagement"
    },
    {
      "id": "project_overview",
      "title": "Project Overview",
      "content": "Detailed description of what will be built/delivered"
    },
    {
      "id": "scope_of_work",
      "title": "Scope of Work",
      "content": "• Bullet-pointed list of all deliverables"
    },
    {
      "id": "approach",
      "title": "Approach & Methodology",
      "content": "How you will execute the project"
    },
    {
      "id": "timeline",
      "title": "Project Timeline",
      "content": "Week-by-week or phase-based timeline"
    },
    {
      "id": "investment",
      "title": "Investment",
      "content": "Pricing narrative explaining the value"
    },
    {
      "id": "terms",
      "title": "Terms & Conditions",
      "content": "Payment terms, IP ownership, revision policy, kill fee"
    }
  ],
  "pricing_table": [
    {
      "description": "Item description",
      "quantity": 1,
      "unit": "project",
      "rate": 5000,
      "amount": 5000
    }
  ],
  "total_amount": 5000,
  "currency": "USD"
}`

  const userMessage = `Generate a professional freelance proposal for the following brief:

CLIENT: ${clientName || 'The Client'}
CATEGORY: ${templateCategory || 'general'}
FREELANCER RATE: $${profile?.default_hourly_rate || 150}/hr
FREELANCER SERVICES: ${profile?.services?.join(', ') || 'development, consulting'}

BRIEF:
${brief}

Make it specific to this brief. Use professional but approachable language. Price appropriately for the scope. Return ONLY the JSON object.`

  try {
    // Try Anthropic SDK first (if ANTHROPIC_API_KEY is set)
    if (process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY.startsWith('sk-placeholder')) {
      const Anthropic = (await import('@anthropic-ai/sdk')).default
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
      const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-5',
        max_tokens: 4096,
        messages: [{ role: 'user', content: userMessage }],
        system: systemPrompt,
      })
      const content = message.content[0]
      if (content.type !== 'text') throw new Error('Unexpected response type')
      const proposal = JSON.parse(content.text)
      return NextResponse.json(proposal)
    }

    // Fallback: OpenRouter API (OpenAI-compatible)
    const openrouterKey = process.env.OPENROUTER_API_KEY
    if (!openrouterKey) {
      return NextResponse.json({ error: 'No AI API key configured' }, { status: 500 })
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openrouterKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://proposal-pilot.vercel.app',
        'X-Title': 'ProposalPilot',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-sonnet-4-5',
        max_tokens: 4096,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('OpenRouter error:', errText)
      return NextResponse.json({ error: 'AI generation failed' }, { status: 500 })
    }

    const data = await response.json()
    const text = data.choices?.[0]?.message?.content
    if (!text) throw new Error('No content in response')

    // Strip markdown code blocks if present
    const cleaned = text.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
    const proposal = JSON.parse(cleaned)
    return NextResponse.json(proposal)
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json({ error: 'Failed to generate proposal' }, { status: 500 })
  }
}
