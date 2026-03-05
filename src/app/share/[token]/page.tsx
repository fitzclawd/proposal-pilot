import { notFound } from 'next/navigation'
import { Sparkles, Eye } from 'lucide-react'
import type { Proposal } from '@/types'

interface SharePageProps {
  params: { token: string }
}

async function getProposal(token: string): Promise<Proposal | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/share/${token}`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export default async function SharePage({ params }: SharePageProps) {
  const proposal = await getProposal(params.token)

  if (!proposal) {
    notFound()
  }

  const brandColor = '#6366f1' // default; profile color not included in safe share data
  const sections = proposal.content?.sections || []
  const pricingTable = proposal.content?.pricing_table || []
  const totalAmount = proposal.content?.total_amount || 0
  const currency = proposal.content?.currency || 'USD'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header bar */}
      <div
        className="h-1.5 w-full"
        style={{ backgroundColor: brandColor }}
      />

      {/* Nav */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: brandColor }}
            >
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">ProposalPilot</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Eye className="w-4 h-4" />
            <span>Proposal</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Title block */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
          <div
            className="px-8 py-10"
            style={{
              background: `linear-gradient(135deg, ${brandColor}15 0%, ${brandColor}05 100%)`,
              borderBottom: `3px solid ${brandColor}`,
            }}
          >
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
              {proposal.title}
            </h1>
            {proposal.client_name && (
              <p className="text-lg text-gray-600">
                Prepared for{' '}
                <span className="font-semibold" style={{ color: brandColor }}>
                  {proposal.client_name}
                </span>
              </p>
            )}
            <p className="text-sm text-gray-400 mt-4">
              {new Date(proposal.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6 mb-8">
          {sections.map((section, idx) => (
            <div
              key={section.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
            >
              <div
                className="px-8 py-4 border-b border-gray-100 flex items-center gap-3"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: brandColor }}
                >
                  {idx + 1}
                </div>
                <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
              </div>
              <div className="px-8 py-6">
                {section.content ? (
                  <div className="prose prose-gray max-w-none">
                    {section.content.split('\n').map((line, i) => {
                      if (line.startsWith('• ') || line.startsWith('- ') || line.startsWith('* ')) {
                        return (
                          <div key={i} className="flex items-start gap-2 mb-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                              style={{ backgroundColor: brandColor }}
                            />
                            <span className="text-gray-700 leading-relaxed">
                              {line.replace(/^[•\-\*]\s/, '')}
                            </span>
                          </div>
                        )
                      }
                      if (line.trim() === '') return <div key={i} className="h-3" />
                      return (
                        <p key={i} className="text-gray-700 leading-relaxed mb-2">
                          {line}
                        </p>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-gray-400 italic">Content pending</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Pricing table */}
        {pricingTable.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
            <div className="px-8 py-4 border-b border-gray-100 flex items-center gap-3">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ backgroundColor: brandColor }}
              >
                $
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Investment Summary</h2>
            </div>
            <div className="px-8 py-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 font-semibold text-gray-600">Description</th>
                      <th className="text-right py-3 font-semibold text-gray-600 hidden sm:table-cell">
                        Qty
                      </th>
                      <th className="text-right py-3 font-semibold text-gray-600 hidden sm:table-cell">
                        Rate
                      </th>
                      <th className="text-right py-3 font-semibold text-gray-600">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pricingTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 text-gray-700">{row.description}</td>
                        <td className="py-3 text-right text-gray-500 hidden sm:table-cell">
                          {row.quantity} {row.unit}
                        </td>
                        <td className="py-3 text-right text-gray-500 hidden sm:table-cell">
                          ${row.rate.toLocaleString()}
                        </td>
                        <td className="py-3 text-right font-semibold text-gray-900">
                          ${(row.amount || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-900">
                      <td
                        colSpan={3}
                        className="pt-4 font-bold text-gray-900 text-base hidden sm:table-cell"
                      >
                        Total Investment
                      </td>
                      <td
                        colSpan={1}
                        className="pt-4 font-bold text-gray-900 text-base table-cell sm:hidden"
                      >
                        Total
                      </td>
                      <td
                        className="pt-4 text-right font-black text-xl"
                        style={{ color: brandColor }}
                      >
                        ${totalAmount.toLocaleString()} {currency}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <p>
            © {new Date().getFullYear()} — This proposal was prepared exclusively for{' '}
            {proposal.client_name || 'you'}
          </p>
          <a
            href="/"
            className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Built with ProposalPilot
          </a>
        </div>
      </footer>
    </div>
  )
}
