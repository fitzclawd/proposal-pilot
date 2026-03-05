import { Sparkles } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left — Brand panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12 flex-col justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">ProposalPilot</span>
        </div>

        <div className="space-y-6">
          <h2 className="text-4xl font-bold text-white leading-tight">
            Win more clients.
            <br />
            Write fewer proposals.
          </h2>
          <p className="text-indigo-200 text-lg leading-relaxed">
            AI-powered proposal generation for freelancers and agencies. Turn any brief into a
            polished SOW in seconds.
          </p>

          {/* Mock proposal card */}
          <div className="bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-violet-400 flex items-center justify-center text-white font-bold text-sm">
                AC
              </div>
              <div>
                <div className="text-white font-semibold text-sm">Acme Corp Redesign</div>
                <div className="text-indigo-300 text-xs">Sent 2h ago · Viewed 3 times</div>
              </div>
              <div className="ml-auto">
                <span className="bg-green-400/20 text-green-300 text-xs font-semibold px-2 py-1 rounded-full">
                  Accepted
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-indigo-300">Total value</span>
                <span className="text-white font-bold">$18,500</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5">
                <div className="bg-green-400 h-1.5 rounded-full w-full" />
              </div>
            </div>
          </div>
        </div>

        <div className="text-indigo-300 text-sm">
          Trusted by 1,200+ freelancers in early access
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">ProposalPilot</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
