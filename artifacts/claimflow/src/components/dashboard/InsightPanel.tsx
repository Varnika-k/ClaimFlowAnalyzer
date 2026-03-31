import { motion, AnimatePresence } from "framer-motion";
import { useGetClaimById } from "@workspace/api-client-react";
import {
  X, Sparkles, Clock, AlertTriangle, FileText, CheckCircle2,
  Circle, User, AlertCircle, Zap, TrendingUp, Shield, ArrowRight,
  Timer, Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format, addDays } from "date-fns";

interface InsightPanelProps {
  claimId: string | null;
  onClose: () => void;
}

function SLABar({ current, target, status }: { current: number; target: number; status: string }) {
  const pct = Math.min((current / target) * 100, 100);
  const color =
    status === "breached" ? "bg-destructive" :
    status === "at-risk"  ? "bg-orange-500" :
    "bg-emerald-500";
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>0 days</span>
        <span>Target: {target}d</span>
      </div>
      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.3 }}
        />
      </div>
      <div className="flex justify-between items-center">
        <span className="text-xs text-muted-foreground">{current}d used</span>
        <Badge
          variant={status === "on-track" ? "secondary" : "outline"}
          className={`text-xs font-mono ${
            status === "breached" ? "border-destructive/40 text-destructive bg-destructive/10" :
            status === "at-risk"  ? "border-orange-400/40 text-orange-500 bg-orange-500/10" :
            "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
          }`}
        >
          {status === "on-track" ? "On Track" : status === "at-risk" ? "At Risk" : "Breached"}
        </Badge>
      </div>
    </div>
  );
}

function ConfidenceRing({ value }: { value: number }) {
  const clampedValue = Math.min(Math.max(value, 0), 100);
  const r = 32;
  const circ = 2 * Math.PI * r;
  const dash = (clampedValue / 100) * circ;
  const color = clampedValue >= 85 ? "#22c55e" : clampedValue >= 65 ? "#f59e0b" : "#ef4444";
  const label = clampedValue >= 85 ? "High" : clampedValue >= 65 ? "Moderate" : "Low";

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex items-center justify-center w-20 h-20 shrink-0">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
          <motion.circle
            cx="40" cy="40" r={r} fill="none"
            stroke={color} strokeWidth="6" strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ - dash }}
            transition={{ duration: 1.1, ease: "easeOut", delay: 0.2 }}
          />
        </svg>
        <span className="absolute text-sm font-bold font-mono" style={{ color }}>
          {clampedValue.toFixed(0)}%
        </span>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">Processing Confidence</p>
        <p className="text-base font-bold" style={{ color }}>{label} Confidence</p>
        <p className="text-xs text-muted-foreground mt-1">AI model certainty in recommendation</p>
      </div>
    </div>
  );
}

// Workload level per agent (deterministic from known pool)
const AGENT_LOAD: Record<string, { claims: number; label: string; color: string }> = {
  "J. Harrison":   { claims: 8,  label: "High load",   color: "text-orange-500" },
  "M. Torres":     { claims: 4,  label: "Moderate",    color: "text-yellow-500 dark:text-yellow-400" },
  "Dr. Priya R.":  { claims: 11, label: "Overloaded",  color: "text-destructive" },
  "K. Simmons":    { claims: 6,  label: "Moderate",    color: "text-yellow-500 dark:text-yellow-400" },
  "L. Davis":      { claims: 3,  label: "Available",   color: "text-emerald-500" },
  "R. Chen":       { claims: 5,  label: "Moderate",    color: "text-yellow-500 dark:text-yellow-400" },
  "S. Patel":      { claims: 2,  label: "Available",   color: "text-emerald-500" },
  "P. Rodriguez":  { claims: 7,  label: "High load",   color: "text-orange-500" },
};

export function InsightPanel({ claimId, onClose }: InsightPanelProps) {
  const { data: claim, isLoading } = useGetClaimById(claimId || "", {
    query: { enabled: !!claimId },
  });

  const agentLoad = claim?.assignedTo ? AGENT_LOAD[claim.assignedTo] : undefined;

  const isTerminal = claim && ["Approved", "Denied", "Closed"].includes(claim.status);
  const isDelayed = claim && !isTerminal && claim.daysOpen > (claim.slaTargetDays * 0.4);

  const etaDate = claim && claim.predictedEtaDays > 0
    ? addDays(new Date(), claim.predictedEtaDays)
    : null;

  return (
    <AnimatePresence>
      {claimId && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ x: "100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.6 }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-card border-l border-border/50 shadow-2xl flex flex-col"
          >
            {/* ── Header ─────────────────────────────────────── */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-lg">
                  <BrainCircuitIcon className="text-primary" size={16} />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-sm text-foreground">Claim Intelligence</h2>
                  {claim && !isLoading && (
                    <p className="text-xs text-muted-foreground font-mono">{claim.claimNumber}</p>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X size={16} />
              </Button>
            </div>

            {/* ── Scrollable content ──────────────────────────── */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {isLoading || !claim ? (
                <div className="space-y-5">
                  <Skeleton className="h-20 w-full rounded-xl" />
                  <Skeleton className="h-28 w-full rounded-xl" />
                  <Skeleton className="h-40 w-full rounded-xl" />
                  <Skeleton className="h-32 w-full rounded-xl" />
                </div>
              ) : (
                <>
                  {/* ── 1. Claim Identity ── */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-display font-bold text-foreground">{claim.claimNumber}</h3>
                      <p className="text-muted-foreground text-sm mt-0.5">{claim.claimantName} • {claim.type}</p>
                      <p className="text-muted-foreground text-xs mt-0.5">
                        Submitted {format(new Date(claim.submittedAt), "MMM dd, yyyy")} · {claim.daysOpen}d open
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant={claim.status === "Approved" ? "default" : claim.status === "Denied" ? "destructive" : "secondary"}>
                        {claim.status}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={
                          claim.priority === "Critical" ? "border-destructive/40 text-destructive bg-destructive/10" :
                          claim.priority === "High"     ? "border-orange-400/40 text-orange-500 bg-orange-500/10" :
                          "border-border"
                        }
                      >
                        {claim.priority}
                      </Badge>
                    </div>
                  </div>

                  {/* ── 10. Processing Confidence Score ── */}
                  <div className="bg-muted/30 border border-border/50 rounded-xl p-4">
                    <ConfidenceRing value={claim.aiConfidence} />
                  </div>

                  {/* ── 2. AI Recommendation ── */}
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 relative overflow-hidden">
                    <div className="absolute top-2 right-3 opacity-5">
                      <Sparkles size={52} />
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles size={14} className="text-primary" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">AI Recommendation</p>
                    </div>
                    <p className="text-foreground font-semibold text-base leading-snug mb-3">
                      {claim.aiRecommendation}
                    </p>
                    <p className="text-sm text-foreground/70 leading-relaxed">{claim.aiSummary}</p>
                  </div>

                  {/* ── 6. SLA Comparison ── */}
                  <div className="border border-border/50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Timer size={14} className="text-muted-foreground" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">SLA Tracking</p>
                    </div>
                    <SLABar current={claim.daysOpen} target={claim.slaTargetDays} status={claim.slaStatus} />
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="text-center">
                        <p className="text-lg font-bold font-mono text-foreground">{claim.daysOpen}d</p>
                        <p className="text-xs text-muted-foreground">Elapsed</p>
                      </div>
                      <div className="text-center border-x border-border/30">
                        <p className="text-lg font-bold font-mono text-foreground">{claim.slaTargetDays}d</p>
                        <p className="text-xs text-muted-foreground">Target</p>
                      </div>
                      <div className="text-center">
                        <p className={`text-lg font-bold font-mono ${claim.daysOpen > claim.slaTargetDays ? "text-destructive" : "text-foreground"}`}>
                          {claim.daysOpen > claim.slaTargetDays ? `+${claim.daysOpen - claim.slaTargetDays}d` : `${claim.slaTargetDays - claim.daysOpen}d`}
                        </p>
                        <p className="text-xs text-muted-foreground">{claim.daysOpen > claim.slaTargetDays ? "Over" : "Remaining"}</p>
                      </div>
                    </div>
                  </div>

                  {/* ── 4. Predictive ETA ── */}
                  {!isTerminal && (
                    <div className="border border-border/50 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp size={14} className="text-muted-foreground" />
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Predictive ETA</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-2xl font-bold font-mono text-foreground">
                            {claim.predictedEtaDays === 0 ? "Today" : `${claim.predictedEtaDays}d`}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {etaDate ? `Est. resolution by ${format(etaDate, "MMM dd, yyyy")}` : "Resolution imminent"}
                          </p>
                        </div>
                        <div className={`p-3 rounded-xl ${claim.predictedEtaDays <= 3 ? "bg-emerald-500/10" : claim.predictedEtaDays <= 7 ? "bg-yellow-500/10" : "bg-destructive/10"}`}>
                          <Clock size={22} className={claim.predictedEtaDays <= 3 ? "text-emerald-500" : claim.predictedEtaDays <= 7 ? "text-yellow-500 dark:text-yellow-400" : "text-destructive"} />
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Based on {claim.department} dept. avg processing patterns — {claim.slaStatus === "on-track" ? "within SLA" : claim.slaStatus === "at-risk" ? "SLA at risk" : "SLA breached"}.
                      </p>
                    </div>
                  )}

                  {/* ── 7. Escalation Suggestion ── */}
                  {claim.escalationSuggested && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="border border-orange-400/30 bg-orange-500/5 rounded-xl p-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-1.5 bg-orange-500/10 rounded-lg shrink-0 mt-0.5">
                          <Zap size={14} className="text-orange-500" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">Escalation Recommended</p>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{claim.escalationReason}</p>
                          <Button size="sm" variant="outline" className="mt-3 h-7 text-xs border-orange-400/30 text-orange-600 dark:text-orange-400">
                            <ArrowRight size={12} className="mr-1" />
                            Initiate Escalation
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ── 2b. Delay Insight (Why is this delayed?) ── */}
                  {isDelayed && (
                    <div className="border border-border/50 rounded-xl overflow-hidden">
                      <div className="px-4 py-3 bg-muted/30 border-b border-border/50 flex items-center gap-2">
                        <AlertCircle size={14} className="text-muted-foreground" />
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Delay Analysis</p>
                      </div>
                      <div className="p-4 space-y-4">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-foreground/60 uppercase tracking-wide">Root Cause</p>
                          <p className="text-sm text-foreground leading-relaxed">{claim.delayInsight.rootCause}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-destructive/70 uppercase tracking-wide">Impact</p>
                          <p className="text-sm text-foreground leading-relaxed">{claim.delayInsight.impact}</p>
                        </div>
                        <div className="space-y-1 pt-1 border-t border-border/40">
                          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">Suggested Fix</p>
                          <p className="text-sm text-foreground leading-relaxed">{claim.delayInsight.suggestedFix}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── 3. Responsibility Tracking ── */}
                  <div className="border border-border/50 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <User size={14} className="text-muted-foreground" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Assigned Adjuster</p>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-sm font-bold text-primary">
                            {claim.assignedTo.split(" ").map(n => n[0]).join("").slice(0, 2)}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground text-sm">{claim.assignedTo}</p>
                          <p className="text-xs text-muted-foreground">{claim.department} Department</p>
                        </div>
                      </div>
                      {agentLoad && (
                        <div className="text-right">
                          <p className={`text-sm font-semibold ${agentLoad.color}`}>{agentLoad.label}</p>
                          <p className="text-xs text-muted-foreground">{agentLoad.claims} active claims</p>
                        </div>
                      )}
                    </div>
                    {agentLoad && (
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Workload</span>
                          <span>{agentLoad.claims}/12 capacity</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${agentLoad.claims >= 10 ? "bg-destructive" : agentLoad.claims >= 6 ? "bg-orange-500" : "bg-emerald-500"}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min((agentLoad.claims / 12) * 100, 100)}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ── 1 & 9. Claim Journey + Activity Timeline ── */}
                  <div className="border border-border/50 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-muted/30 border-b border-border/50 flex items-center gap-2">
                      <Activity size={14} className="text-muted-foreground" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Claim Journey</p>
                    </div>
                    <div className="p-4">
                      <div className="relative space-y-0">
                        <div className="absolute left-[15px] top-4 bottom-4 w-px bg-border/60" />
                        {claim.trackingSteps?.map((step, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.05 + idx * 0.06 }}
                            className="relative flex items-start gap-3 pb-5 last:pb-0"
                          >
                            <div className={`
                              relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 shrink-0 transition-all text-xs font-bold
                              ${step.status === "completed" ? "bg-primary border-primary text-primary-foreground" :
                                step.status === "current"   ? "bg-background border-primary text-primary ring-3 ring-primary/20" :
                                                              "bg-muted border-border text-muted-foreground"}
                            `}>
                              {step.status === "completed" ? (
                                <CheckCircle2 size={14} />
                              ) : step.status === "current" ? (
                                <Clock size={14} className="animate-pulse" />
                              ) : (
                                <Circle size={14} />
                              )}
                            </div>
                            <div className={`flex-1 pt-0.5 ${step.status === "pending" ? "opacity-50" : ""}`}>
                              <div className="flex items-center gap-2">
                                <p className={`text-sm font-semibold ${step.status === "pending" ? "text-muted-foreground" : "text-foreground"}`}>
                                  {step.label}
                                </p>
                                {step.status === "current" && (
                                  <span className="text-xs text-primary font-medium">• Active</span>
                                )}
                                {step.status === "completed" && idx === 0 && (
                                  <span className="text-xs text-muted-foreground font-mono">
                                    {format(new Date(claim.submittedAt), "MMM dd")}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.description}</p>
                              {step.status === "current" && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Handled by <span className="font-medium text-foreground">{claim.assignedTo}</span>
                                </p>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* ── Details ── */}
                  <div className="border border-border/50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText size={14} className="text-muted-foreground" />
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Claim Details</p>
                    </div>
                    <dl className="space-y-2.5 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Department</dt>
                        <dd className="font-medium text-foreground">{claim.department}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Claim Amount</dt>
                        <dd className="font-mono font-semibold text-foreground">${claim.amount.toLocaleString()}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Submitted</dt>
                        <dd className="font-medium text-foreground">{format(new Date(claim.submittedAt), "MMM dd, yyyy")}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Last Updated</dt>
                        <dd className="font-medium text-foreground">{format(new Date(claim.updatedAt), "MMM dd, yyyy")}</dd>
                      </div>
                    </dl>
                  </div>
                </>
              )}
            </div>

            {/* ── Footer ─────────────────────────────────────── */}
            <div className="px-6 py-4 border-t border-border/50 bg-background/50 shrink-0 flex gap-3">
              <Button className="flex-1 font-semibold" size="default">
                Process Claim
              </Button>
              {claim?.escalationSuggested && (
                <Button variant="outline" size="default" className="border-orange-400/40 text-orange-600 dark:text-orange-400">
                  <AlertTriangle size={14} className="mr-1.5" />
                  Escalate
                </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function BrainCircuitIcon({ size, className }: { size: number; className?: string }) {
  return <Sparkles size={size} className={className} />;
}
