import { useState } from "react";
import { ShieldCheck, UserCircle, Building2, ArrowRight, Check } from "lucide-react";

export function FocusedStructured() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6 font-['Inter']">
      <div className="w-full max-w-4xl">

        {/* Top label */}
        <div className="flex items-center justify-center mb-12">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/10 bg-white/5">
            <ShieldCheck size={14} className="text-indigo-400" />
            <span className="text-xs font-medium text-white/60 tracking-widest uppercase">ClaimFlow — AI Insurance Intelligence</span>
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-14">
          <h1 className="text-5xl font-bold tracking-tight text-white mb-4 leading-[1.1]">
            Select your workspace
          </h1>
          <p className="text-base text-white/40 max-w-sm mx-auto leading-relaxed">
            Each workspace is tailored to your role. Choose how you'd like to continue.
          </p>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          {/* Customer Portal */}
          <button
            onMouseEnter={() => setHovered("customer")}
            onMouseLeave={() => setHovered(null)}
            className="relative text-left p-8 rounded-2xl border transition-all duration-200 overflow-hidden group"
            style={{
              background: hovered === "customer" ? "rgba(99,102,241,0.06)" : "rgba(255,255,255,0.03)",
              borderColor: hovered === "customer" ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.07)",
            }}
          >
            {/* Glow */}
            <div
              className="absolute -top-12 -left-12 w-48 h-48 rounded-full blur-3xl transition-opacity duration-300"
              style={{
                background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
                opacity: hovered === "customer" ? 1 : 0,
              }}
            />

            <div className="relative z-10">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
                <UserCircle size={20} className="text-indigo-400" />
              </div>

              <h2 className="text-xl font-semibold text-white mb-2">Customer Portal</h2>
              <p className="text-sm text-white/40 leading-relaxed mb-8">
                Track existing claims, submit new incidents, and receive real-time updates securely.
              </p>

              <div className="space-y-2 mb-8">
                {["View claim status & timeline", "Submit new incidents", "Secure document upload"].map(feat => (
                  <div key={feat} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-indigo-500/10 flex items-center justify-center">
                      <Check size={10} className="text-indigo-400" />
                    </div>
                    <span className="text-xs text-white/40">{feat}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-widest group-hover:gap-3 transition-all">
                Enter workspace
                <ArrowRight size={14} />
              </div>
            </div>
          </button>

          {/* Operations Dashboard */}
          <button
            onMouseEnter={() => setHovered("ops")}
            onMouseLeave={() => setHovered(null)}
            className="relative text-left p-8 rounded-2xl border transition-all duration-200 overflow-hidden group"
            style={{
              background: hovered === "ops" ? "rgba(168,85,247,0.06)" : "rgba(255,255,255,0.03)",
              borderColor: hovered === "ops" ? "rgba(168,85,247,0.35)" : "rgba(255,255,255,0.07)",
            }}
          >
            {/* Featured badge */}
            <div className="absolute top-4 right-4 px-2.5 py-1 bg-purple-500/15 border border-purple-500/25 rounded-full">
              <span className="text-[10px] font-semibold text-purple-400 uppercase tracking-widest">Admin</span>
            </div>

            {/* Glow */}
            <div
              className="absolute -top-12 -right-12 w-48 h-48 rounded-full blur-3xl transition-opacity duration-300"
              style={{
                background: "radial-gradient(circle, rgba(168,85,247,0.18) 0%, transparent 70%)",
                opacity: hovered === "ops" ? 1 : 0,
              }}
            />

            <div className="relative z-10">
              <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6">
                <Building2 size={20} className="text-purple-400" />
              </div>

              <h2 className="text-xl font-semibold text-white mb-2">Operations Dashboard</h2>
              <p className="text-sm text-white/40 leading-relaxed mb-8">
                Full administrative access to AI triage, analytics, team workload, and claim processing.
              </p>

              <div className="space-y-2 mb-8">
                {["AI claim triage & scoring", "SLA & bottleneck tracking", "Team workload management"].map(feat => (
                  <div key={feat} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-purple-500/10 flex items-center justify-center">
                      <Check size={10} className="text-purple-400" />
                    </div>
                    <span className="text-xs text-white/40">{feat}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 uppercase tracking-widest group-hover:gap-3 transition-all">
                Enter workspace
                <ArrowRight size={14} />
              </div>
            </div>
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-white/20">
          Role selection determines your permissions. You can switch workspaces at any time.
        </p>
      </div>
    </div>
  );
}
