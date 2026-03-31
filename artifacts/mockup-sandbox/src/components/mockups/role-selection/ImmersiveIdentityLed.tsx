import { useState } from "react";
import { ShieldCheck, UserCircle, Building2, ArrowRight } from "lucide-react";

export function ImmersiveIdentityLed() {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div
      className="min-h-screen flex items-stretch font-['Inter']"
      style={{
        background: "linear-gradient(135deg, #06060e 0%, #0d0d1a 50%, #07070f 100%)"
      }}
    >
      {/* Left: Branding pillar */}
      <div className="hidden lg:flex flex-col justify-between w-[340px] shrink-0 p-10 border-r border-white/5 relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-1/2"
            style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(99,102,241,0.12) 0%, transparent 60%)" }} />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center">
              <ShieldCheck size={18} className="text-indigo-400" />
            </div>
            <span className="font-semibold text-white text-base tracking-tight">ClaimFlow</span>
          </div>

          <h2 className="text-2xl font-bold text-white leading-snug mb-4">
            AI-powered<br />claims intelligence
          </h2>
          <p className="text-sm text-white/35 leading-relaxed">
            The next generation platform for insurance operations. Transparent, fast, and intelligent.
          </p>
        </div>

        {/* Stats */}
        <div className="relative z-10 space-y-6">
          {[
            { label: "Avg. Resolution Speed", value: "8.4 days", trend: "↓ 28%" },
            { label: "AI Confidence Score", value: "87.4%", trend: "↑ 4.2%" },
            { label: "SLA Compliance", value: "94%", trend: "On track" },
          ].map(stat => (
            <div key={stat.label}>
              <p className="text-xs text-white/25 uppercase tracking-widest mb-1">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white font-['tabular-nums']">{stat.value}</span>
                <span className="text-xs text-white/35">{stat.trend}</span>
              </div>
            </div>
          ))}
        </div>

        <p className="relative z-10 text-xs text-white/15">© 2025 ClaimFlow. All rights reserved.</p>
      </div>

      {/* Right: Selection panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 60% 40%, rgba(168,85,247,0.05) 0%, transparent 60%)" }}
        />

        <div className="relative z-10 w-full max-w-md">
          <div className="mb-10">
            <p className="text-xs font-medium text-white/30 uppercase tracking-widest mb-3">Who are you?</p>
            <h1 className="text-3xl font-bold text-white leading-tight">
              Choose your workspace
            </h1>
          </div>

          <div className="space-y-3">
            {/* Customer Card */}
            <button
              onMouseEnter={() => setHovered("customer")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setSelected("customer")}
              className="relative w-full text-left rounded-2xl border overflow-hidden transition-all duration-200"
              style={{
                padding: "1.25rem 1.5rem",
                background: selected === "customer"
                  ? "rgba(99,102,241,0.1)"
                  : hovered === "customer"
                  ? "rgba(255,255,255,0.04)"
                  : "rgba(255,255,255,0.025)",
                borderColor: selected === "customer"
                  ? "rgba(99,102,241,0.5)"
                  : hovered === "customer"
                  ? "rgba(255,255,255,0.1)"
                  : "rgba(255,255,255,0.06)",
                boxShadow: selected === "customer" ? "0 0 0 1px rgba(99,102,241,0.2)" : "none",
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: selected === "customer" ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.06)",
                  }}>
                  <UserCircle size={18} className={selected === "customer" ? "text-indigo-400" : "text-white/40"} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm">Policyholder / Customer</p>
                  <p className="text-xs text-white/35 mt-0.5">Track claims, submit incidents, view your coverage</p>
                </div>
                <div
                  className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                  style={{
                    borderColor: selected === "customer" ? "#6366f1" : "rgba(255,255,255,0.2)",
                    background: selected === "customer" ? "#6366f1" : "transparent",
                  }}
                >
                  {selected === "customer" && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>
            </button>

            {/* Ops Card */}
            <button
              onMouseEnter={() => setHovered("ops")}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setSelected("ops")}
              className="relative w-full text-left rounded-2xl border overflow-hidden transition-all duration-200"
              style={{
                padding: "1.25rem 1.5rem",
                background: selected === "ops"
                  ? "rgba(168,85,247,0.1)"
                  : hovered === "ops"
                  ? "rgba(255,255,255,0.04)"
                  : "rgba(255,255,255,0.025)",
                borderColor: selected === "ops"
                  ? "rgba(168,85,247,0.5)"
                  : hovered === "ops"
                  ? "rgba(255,255,255,0.1)"
                  : "rgba(255,255,255,0.06)",
                boxShadow: selected === "ops" ? "0 0 0 1px rgba(168,85,247,0.2)" : "none",
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: selected === "ops" ? "rgba(168,85,247,0.2)" : "rgba(255,255,255,0.06)",
                  }}>
                  <Building2 size={18} className={selected === "ops" ? "text-purple-400" : "text-white/40"} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm">Operations / Adjuster</p>
                  <p className="text-xs text-white/35 mt-0.5">AI triage, analytics, team management, full access</p>
                </div>
                <div
                  className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                  style={{
                    borderColor: selected === "ops" ? "#a855f7" : "rgba(255,255,255,0.2)",
                    background: selected === "ops" ? "#a855f7" : "transparent",
                  }}
                >
                  {selected === "ops" && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>
            </button>
          </div>

          {/* CTA */}
          <button
            className="mt-6 w-full h-12 rounded-2xl flex items-center justify-center gap-2 font-semibold text-sm transition-all duration-200"
            style={{
              background: selected
                ? selected === "customer"
                  ? "linear-gradient(135deg, #6366f1, #4f46e5)"
                  : "linear-gradient(135deg, #a855f7, #7c3aed)"
                : "rgba(255,255,255,0.06)",
              color: selected ? "white" : "rgba(255,255,255,0.3)",
              cursor: selected ? "pointer" : "default",
            }}
          >
            {selected ? (
              <>Enter Workspace <ArrowRight size={16} /></>
            ) : (
              "Select a workspace to continue"
            )}
          </button>

          <p className="mt-4 text-center text-xs text-white/20">
            You can switch workspaces anytime from your account settings.
          </p>
        </div>
      </div>
    </div>
  );
}
