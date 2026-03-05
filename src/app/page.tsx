'use client'

import { useState } from 'react'
import { Zap, Share2, BookTemplate, CheckCircle, ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import Link from 'next/link'

export default function LandingPage() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleWaitlist(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      })
      const data = await res.json()
      if (data.message) {
        toast.success(data.message)
        setSubmitted(true)
      } else {
        toast.error(data.error || 'Something went wrong')
      }
    } catch {
      toast.error('Failed to join waitlist')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">ProposalPilot</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">
              Sign in
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-indigo-50 via-white to-white">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-6 bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-0">
            ✨ AI-powered proposal generation
          </Badge>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
            Turn briefs into
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              {' '}proposals{' '}
            </span>
            in 15 seconds
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Paste your client brief. Get a polished, professional proposal ready to send.
            Built for freelancers and small agencies who bill by the hour, not by the word.
          </p>

          {/* Social proof */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-12 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>73M+ freelancers worldwide</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>2–5 hours per proposal. Not anymore.</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Win more clients, faster</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 h-12 text-base font-semibold shadow-lg shadow-indigo-200"
              >
                Get early access <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button
                variant="outline"
                size="lg"
                className="h-12 text-base font-semibold border-gray-200 text-gray-700 hover:bg-gray-50"
              >
                See how it works
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero visual */}
        <div className="max-w-4xl mx-auto mt-16">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <span className="ml-2 text-xs text-gray-400">proposal-pilot.vercel.app</span>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Your Brief</div>
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600 font-mono leading-relaxed">
                  &ldquo;We need a full redesign of our SaaS dashboard. React frontend, Node API, PostgreSQL. Timeline: 6 weeks. Budget: flexible. We have 2 designers on the team...&rdquo;
                </div>
                <div className="flex items-center gap-2 text-indigo-600 text-sm font-semibold">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  Generating with AI...
                </div>
              </div>
              <div className="space-y-3">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Generated Proposal</div>
                <div className="space-y-2">
                  {['Executive Summary', 'Scope of Work', 'Timeline', 'Investment $18,500'].map((s, i) => (
                    <div key={i} className="flex items-center gap-3 bg-indigo-50 rounded-lg p-3">
                      <CheckCircle className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-700">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-violet-100 text-violet-700 hover:bg-violet-100 border-0">
              Features
            </Badge>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Everything you need to win clients</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              From brief to signed proposal in minutes, not hours.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: 'Smart Generation',
                desc: 'Paste any brief — client email, meeting notes, Slack messages. Our AI turns it into a polished, professional proposal with pricing, timeline, and terms.',
                color: 'bg-yellow-50 text-yellow-600',
              },
              {
                icon: Share2,
                title: 'Share & Track',
                desc: 'Send clients a beautiful shareable link. See when they view it, how many times, and get notified when they accept.',
                color: 'bg-green-50 text-green-600',
              },
              {
                icon: BookTemplate,
                title: 'Pro Templates',
                desc: 'Start with battle-tested templates for web dev, design, consulting, and marketing. Customize and save your own for repeat work.',
                color: 'bg-indigo-50 text-indigo-600',
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div
                key={title}
                className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-5`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark section — How it works */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">How it works</h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">Three steps from brief to signed deal.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Paste your brief', desc: 'Drop in any context — email threads, meeting notes, Slack messages, or bullet points.' },
              { step: '02', title: 'AI generates proposal', desc: 'Claude crafts a tailored proposal with executive summary, scope, timeline, pricing, and terms.' },
              { step: '03', title: 'Send & track', desc: 'Share a branded link. See views in real-time. Update status when they accept.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="relative">
                <div className="text-6xl font-black text-gray-800 mb-4">{step}</div>
                <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
                <p className="text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-indigo-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-0">
              Pricing
            </Badge>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
            <p className="text-lg text-gray-500">Start free. Upgrade when you win bigger deals.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Free',
                price: '$0',
                desc: 'For freelancers just getting started',
                features: ['3 proposals/month', 'Built-in templates', 'Share links', 'Basic tracking'],
                cta: 'Join waitlist',
                popular: false,
              },
              {
                name: 'Pro',
                price: '$29',
                desc: 'For active freelancers & consultants',
                features: ['Unlimited proposals', 'Custom templates', 'Advanced tracking', 'Priority AI', 'Brand customization'],
                cta: 'Join waitlist',
                popular: true,
              },
              {
                name: 'Agency',
                price: '$49',
                desc: 'For small agencies & teams',
                features: ['Everything in Pro', '5 team members', 'Team templates', 'Client portal', 'API access'],
                cta: 'Join waitlist',
                popular: false,
              },
            ].map(({ name, price, desc, features, cta, popular }) => (
              <div
                key={name}
                className={`relative rounded-2xl p-8 ${
                  popular
                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-200 scale-105'
                    : 'bg-white border border-gray-200'
                }`}
              >
                {popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-violet-500 text-white border-0 px-4 py-1">Most Popular</Badge>
                  </div>
                )}
                <div className={`text-sm font-semibold mb-2 ${popular ? 'text-indigo-200' : 'text-gray-500'}`}>
                  {name}
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-4xl font-black ${popular ? 'text-white' : 'text-gray-900'}`}>{price}</span>
                  {price !== '$0' && (
                    <span className={`text-sm ${popular ? 'text-indigo-200' : 'text-gray-500'}`}>/mo</span>
                  )}
                </div>
                <p className={`text-sm mb-6 ${popular ? 'text-indigo-200' : 'text-gray-500'}`}>{desc}</p>
                <ul className="space-y-3 mb-8">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle className={`w-4 h-4 flex-shrink-0 ${popular ? 'text-indigo-200' : 'text-indigo-500'}`} />
                      <span className={popular ? 'text-indigo-100' : 'text-gray-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href="#waitlist">
                  <Button
                    className={`w-full ${
                      popular
                        ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {cta}
                  </Button>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Waitlist */}
      <section id="waitlist" className="py-24 px-4 sm:px-6 lg:px-8 bg-indigo-600">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Join the waitlist</h2>
          <p className="text-indigo-200 mb-8 text-lg">
            Be first when we launch. No spam, just one email when the doors open.
          </p>

          {submitted ? (
            <div className="bg-white/10 rounded-2xl p-8 text-white">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-300" />
              <h3 className="text-xl font-semibold mb-2">You&apos;re on the list! 🎉</h3>
              <p className="text-indigo-200">We&apos;ll reach out as soon as we launch.</p>
            </div>
          ) : (
            <form onSubmit={handleWaitlist} className="flex flex-col gap-3">
              <Input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-indigo-300 focus-visible:ring-white"
              />
              <Input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-white/10 border-white/20 text-white placeholder:text-indigo-300 focus-visible:ring-white"
              />
              <Button
                type="submit"
                disabled={loading}
                size="lg"
                className="h-12 bg-white text-indigo-600 hover:bg-indigo-50 font-semibold"
              >
                {loading ? 'Joining...' : 'Get early access →'}
              </Button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-white">ProposalPilot</span>
          </div>
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} ProposalPilot. Built for freelancers, by freelancers.
          </p>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <Link href="/login" className="hover:text-gray-300 transition-colors">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-gray-300 transition-colors">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
