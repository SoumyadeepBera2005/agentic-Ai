import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuthStore } from '../store/authStore';
import { Zap, Bot, ShieldCheck, Sparkles, PlayCircle, ArrowRight, CheckCircle, GitBranch } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="h-20 border-b border-dark-border px-6 sm:px-12 flex items-center justify-between glass-panel sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-white">Agentflow<span className="text-indigo-400">_AI</span></span>
        </div>

        <div className="flex items-center space-x-4">
          <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition px-4 py-2">
            Sign In
          </Link>
          <Link href="/register" className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-lg shadow-lg shadow-indigo-600/30 transition flex items-center space-x-2">
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-8">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Autonomous AI Operations Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
          Turn Natural Language Prompts into <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Executable AI Workflows</span>
        </h1>

        <p className="text-lg sm:text-xl text-gray-400 max-w-3xl mb-10 leading-relaxed">
          Agentflow_AI orchestrates complex operations through a 5-agent cooperating intelligence chain (Planner, Execution, Validation, Recovery, Monitoring) with real third-party tool integrations.
        </p>

        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5">
          <Link href="/register" className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-xl shadow-indigo-600/30 transition flex items-center justify-center space-x-3 text-base">
            <span>Open Operator Console</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="/login" className="w-full sm:w-auto px-8 py-4 bg-dark-card hover:bg-dark-hover border border-dark-border text-gray-200 font-semibold rounded-xl transition flex items-center justify-center space-x-2 text-base">
            <span>Sign In to Dashboard</span>
          </Link>
        </div>
      </section>

      {/* Showcase Grid */}
      <section className="px-6 py-16 border-t border-dark-border bg-dark-card/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-white mb-12">5-Agent Cooperating Architecture</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { title: 'Planner Agent', desc: 'Computes graph topology ordering & confidence score', color: 'border-blue-500/30 text-blue-400' },
              { title: 'Execution Agent', desc: 'Dispatches API payload steps to integrations', color: 'border-purple-500/30 text-purple-400' },
              { title: 'Validation Agent', desc: 'Verifies required output schema fields', color: 'border-emerald-500/30 text-emerald-400' },
              { title: 'Recovery Agent', desc: 'Classifies failure & decides retry/escalate', color: 'border-amber-500/30 text-amber-400' },
              { title: 'Monitoring Agent', desc: 'Streams live audit timeline over Socket.IO', color: 'border-indigo-500/30 text-indigo-400' }
            ].map((agent, i) => (
              <div key={i} className={`p-5 rounded-xl bg-dark-card border ${agent.color} glass-panel flex flex-col justify-between`}>
                <div>
                  <div className="w-8 h-8 rounded-lg bg-dark-hover flex items-center justify-center font-bold text-sm mb-3">
                    {i + 1}
                  </div>
                  <h3 className="font-semibold text-white text-sm mb-2">{agent.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{agent.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-dark-border text-center text-xs text-gray-500">
        Agentflow_AI Automation Platform &copy; 2026. Enterprise AI Operations.
      </footer>
    </div>
  );
}
