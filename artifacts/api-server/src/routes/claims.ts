import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { claimsTable, activityTable } from "@workspace/db/schema";
import { eq, and, desc, asc, sql } from "drizzle-orm";

const router: IRouter = Router();

// ── Lookup tables ──────────────────────────────────────────────────────────

const ASSIGNED_TO_MAP: Record<string, string[]> = {
  Auto: ["J. Harrison", "M. Torres"],
  Health: ["Dr. Priya R.", "K. Simmons"],
  Property: ["L. Davis", "R. Chen"],
  Life: ["J. Harrison", "S. Patel"],
  Liability: ["K. Simmons", "P. Rodriguez"],
};

function getAssignedTo(department: string, id: number): string {
  const pool = ASSIGNED_TO_MAP[department] ?? ["Unassigned"];
  return pool[id % pool.length];
}

const SLA_TARGETS: Record<string, number> = {
  Auto: 10,
  Health: 14,
  Property: 21,
  Life: 7,
  Liability: 30,
};

const DELAY_INSIGHTS: Record<string, Record<string, { rootCause: string; impact: string; suggestedFix: string }>> = {
  Pending: {
    Auto:      { rootCause: "Claim not yet assigned for initial adjuster review", impact: "Customer left without updates; early SLA window burning", suggestedFix: "Auto-assign to adjuster with lowest current active-claim count" },
    Health:    { rootCause: "Medical authorization delay at intake queue", impact: "Customer uncertainty; potential escalation complaint", suggestedFix: "Manually assign to health intake specialist and send acknowledgment" },
    Property:  { rootCause: "Property inspection slot not yet scheduled", impact: "Review cannot begin without confirmed inspection", suggestedFix: "Contact inspection team to expedite — offer next available slot" },
    Life:      { rootCause: "Beneficiary verification pending — no action taken yet", impact: "Claim cannot advance without identity confirmation", suggestedFix: "Trigger beneficiary verification workflow immediately" },
    Liability: { rootCause: "Third-party statement collection not yet initiated", impact: "Insufficient evidence to assess liability", suggestedFix: "Send third-party statement requests within 24 hours" },
  },
  "Under Review": {
    Auto:      { rootCause: "Vehicle assessment report from repair shop delayed", impact: "Approval calculation blocked; SLA at risk if not resolved in 48h", suggestedFix: "Follow up with shop; request digital report upload to portal" },
    Health:    { rootCause: "Medical record retrieval from provider averaging 8+ days", impact: "Clinical review is blocked until records arrive", suggestedFix: "Send 48-hour deadline notice; escalate to provider relations team" },
    Property:  { rootCause: "Third-party contractor report missing — assessment stalled", impact: "Cannot finalize property valuation; claim aging", suggestedFix: "Re-engage contractor via coordinator; set 72-hour deadline" },
    Life:      { rootCause: "Policy terms review cycle longer than standard benchmark", impact: "Decision delayed beyond SLA window", suggestedFix: "Prioritize to senior underwriter for parallel expedited review" },
    Liability: { rootCause: "Legal team review backlog preventing timely response", impact: "Claim in queue with no customer communication", suggestedFix: "Flag to legal lead for queue re-prioritization" },
  },
  Escalated: {
    Auto:      { rootCause: "Complex accident scenario requires senior adjuster — queue full", impact: "SLA breach imminent; regulatory reporting obligation at risk", suggestedFix: "Pull in specialist from national team or re-assign from low-priority claims" },
    Health:    { rootCause: "Disputed medical necessity — conflicting physician opinions", impact: "Extended delay; customer dissatisfaction and appeal risk", suggestedFix: "Engage external medical reviewer for independent second opinion" },
    Property:  { rootCause: "Valuation discrepancy between claimant and assessor unresolved", impact: "Claim amount contested; legal exposure emerging", suggestedFix: "Engage independent certified property appraiser" },
    Life:      { rootCause: "Contestability period issue under investigation by legal", impact: "Payment blocked pending legal clearance", suggestedFix: "Assign to senior legal counsel; set decision deadline within 5 business days" },
    Liability: { rootCause: "Multi-party dispute requiring arbitration or settlement", impact: "Prolonged resolution; regulatory escalation risk", suggestedFix: "Initiate formal arbitration process or begin settlement negotiation" },
  },
};

function getDelayInsight(status: string, department: string, daysOpen: number, slaTarget: number) {
  // No meaningful delay for terminal or early-stage claims
  if (["Approved", "Denied", "Closed"].includes(status)) {
    return { rootCause: "Claim resolved — no active delay", impact: "None", suggestedFix: "No action required" };
  }
  if (daysOpen < slaTarget * 0.4) {
    return {
      rootCause: "Claim progressing within expected timeframe",
      impact: "None — customer experience within acceptable bounds",
      suggestedFix: "Continue standard processing; monitor for documentation completeness",
    };
  }
  const statusMap = DELAY_INSIGHTS[status] ?? DELAY_INSIGHTS["Under Review"];
  return (statusMap?.[department] ?? statusMap?.["Auto"]) ?? {
    rootCause: "Processing delay detected — review stalled",
    impact: "SLA risk increasing with each passing day",
    suggestedFix: "Review workload and reassign to available adjuster",
  };
}

function getPredictedEtaDays(status: string, daysOpen: number, slaTarget: number): number {
  if (["Approved", "Denied", "Closed"].includes(status)) return 0;
  const remaining = Math.max(0, slaTarget - daysOpen);
  const factor = status === "Escalated" ? 1.6 : status === "Pending" ? 1.3 : 1.15;
  return Math.max(1, Math.round(remaining * factor));
}

const TRACKING_STEPS_BY_STATUS: Record<string, Array<{ step: number; label: string; description: string; status: "completed" | "current" | "pending" }>> = {
  Pending: [
    { step: 1, label: "Submitted", description: "Claim received and logged in system", status: "completed" },
    { step: 2, label: "Initial Review", description: "Assigned to claims adjuster", status: "current" },
    { step: 3, label: "Documentation", description: "Supporting documents being collected", status: "pending" },
    { step: 4, label: "AI Assessment", description: "AI analysis of claim validity", status: "pending" },
    { step: 5, label: "Final Decision", description: "Claim approved or denied", status: "pending" },
  ],
  "Under Review": [
    { step: 1, label: "Submitted", description: "Claim received and logged in system", status: "completed" },
    { step: 2, label: "Initial Review", description: "Assigned to claims adjuster", status: "completed" },
    { step: 3, label: "Documentation", description: "Supporting documents being collected", status: "current" },
    { step: 4, label: "AI Assessment", description: "AI analysis of claim validity", status: "pending" },
    { step: 5, label: "Final Decision", description: "Claim approved or denied", status: "pending" },
  ],
  Approved: [
    { step: 1, label: "Submitted", description: "Claim received and logged in system", status: "completed" },
    { step: 2, label: "Initial Review", description: "Assigned to claims adjuster", status: "completed" },
    { step: 3, label: "Documentation", description: "All documents verified", status: "completed" },
    { step: 4, label: "AI Assessment", description: "AI recommended approval", status: "completed" },
    { step: 5, label: "Final Decision", description: "Claim approved and payment processed", status: "completed" },
  ],
  Denied: [
    { step: 1, label: "Submitted", description: "Claim received and logged in system", status: "completed" },
    { step: 2, label: "Initial Review", description: "Assigned to claims adjuster", status: "completed" },
    { step: 3, label: "Documentation", description: "Documents reviewed", status: "completed" },
    { step: 4, label: "AI Assessment", description: "AI flagged anomalies", status: "completed" },
    { step: 5, label: "Final Decision", description: "Claim denied — see reason", status: "current" },
  ],
  Escalated: [
    { step: 1, label: "Submitted", description: "Claim received and logged in system", status: "completed" },
    { step: 2, label: "Initial Review", description: "Assigned to claims adjuster", status: "completed" },
    { step: 3, label: "Documentation", description: "Supporting documents collected", status: "completed" },
    { step: 4, label: "Escalated", description: "Escalated to senior adjuster for review", status: "current" },
    { step: 5, label: "Final Decision", description: "Awaiting senior review", status: "pending" },
  ],
  Closed: [
    { step: 1, label: "Submitted", description: "Claim received and logged in system", status: "completed" },
    { step: 2, label: "Initial Review", description: "Assigned to claims adjuster", status: "completed" },
    { step: 3, label: "Documentation", description: "All documents verified", status: "completed" },
    { step: 4, label: "AI Assessment", description: "AI analysis complete", status: "completed" },
    { step: 5, label: "Closed", description: "Claim resolved and closed", status: "completed" },
  ],
};

function claimToResponse(claim: typeof claimsTable.$inferSelect) {
  const steps = TRACKING_STEPS_BY_STATUS[claim.status] ?? TRACKING_STEPS_BY_STATUS["Pending"];
  const slaTarget = SLA_TARGETS[claim.department] ?? 14;
  const pct = claim.daysOpen / slaTarget;
  const slaStatus = pct >= 1 ? "breached" : pct >= 0.75 ? "at-risk" : "on-track";
  const escalationSuggested =
    pct >= 0.8 && !["Approved", "Denied", "Closed"].includes(claim.status);
  const escalationReason = escalationSuggested
    ? `Claim has consumed ${Math.round(pct * 100)}% of the SLA window (${slaTarget}d target). Immediate action required to avoid SLA breach.`
    : "";

  return {
    id: String(claim.id),
    claimNumber: claim.claimNumber,
    claimantName: claim.claimantName,
    type: claim.type,
    status: claim.status,
    priority: claim.priority,
    department: claim.department,
    amount: claim.amount,
    submittedAt: claim.submittedAt.toISOString(),
    updatedAt: claim.updatedAt.toISOString(),
    daysOpen: claim.daysOpen,
    aiRecommendation: claim.aiRecommendation,
    aiConfidence: claim.aiConfidence,
    aiSummary: claim.aiSummary,
    assignedTo: getAssignedTo(claim.department, claim.id),
    slaTargetDays: slaTarget,
    slaStatus,
    predictedEtaDays: getPredictedEtaDays(claim.status, claim.daysOpen, slaTarget),
    delayInsight: getDelayInsight(claim.status, claim.department, claim.daysOpen, slaTarget),
    escalationSuggested,
    escalationReason,
    trackingSteps: steps,
  };
}

// ── Routes ─────────────────────────────────────────────────────────────────

router.get("/stats", async (_req, res) => {
  const [rows] = await db.select({
    total: sql<number>`count(*)`.mapWith(Number),
    pending: sql<number>`count(*) filter (where status = 'Pending')`.mapWith(Number),
    approved: sql<number>`count(*) filter (where status = 'Approved')`.mapWith(Number),
    denied: sql<number>`count(*) filter (where status = 'Denied')`.mapWith(Number),
    escalated: sql<number>`count(*) filter (where status = 'Escalated')`.mapWith(Number),
    delayed: sql<number>`count(*) filter (where days_open > 14)`.mapWith(Number),
    avgDays: sql<number>`avg(days_open)`.mapWith(Number),
    totalAmount: sql<number>`sum(amount)`.mapWith(Number),
    avgConfidence: sql<number>`avg(ai_confidence)`.mapWith(Number),
  }).from(claimsTable);

  res.json({
    totalClaims: rows.total,
    pendingClaims: rows.pending,
    approvedClaims: rows.approved,
    deniedClaims: rows.denied,
    escalatedClaims: rows.escalated,
    avgProcessingDays: Math.round((rows.avgDays ?? 0) * 10) / 10,
    totalAmount: rows.totalAmount ?? 0,
    aiAccuracy: Math.round((rows.avgConfidence ?? 0) * 10) / 10,
    delayedClaims: rows.delayed,
  });
});

router.get("/activity", async (_req, res) => {
  const rows = await db.select().from(activityTable).orderBy(desc(activityTable.timestamp)).limit(20);
  res.json(rows.map(r => ({
    id: String(r.id),
    claimNumber: r.claimNumber,
    action: r.action,
    actor: r.actor,
    timestamp: r.timestamp.toISOString(),
    type: r.type,
  })));
});

router.get("/bottleneck", async (_req, res) => {
  const rows = await db.select({
    department: claimsTable.department,
    total: sql<number>`count(*)`.mapWith(Number),
    avgDays: sql<number>`avg(days_open)`.mapWith(Number),
    maxDays: sql<number>`max(days_open)`.mapWith(Number),
    pending: sql<number>`count(*) filter (where status = 'Pending')`.mapWith(Number),
    escalated: sql<number>`count(*) filter (where status = 'Escalated')`.mapWith(Number),
  }).from(claimsTable).groupBy(claimsTable.department);

  const result = rows.map(r => {
    const slaTarget = SLA_TARGETS[r.department] ?? 14;
    const avgDays = Math.round((r.avgDays ?? 0) * 10) / 10;
    const breachRate = avgDays >= slaTarget ? 100 : Math.round((avgDays / slaTarget) * 100);
    return {
      department: r.department,
      total: r.total,
      avgDays,
      maxDays: r.maxDays ?? 0,
      pending: r.pending,
      escalated: r.escalated,
      slaTarget,
      slaUsedPct: Math.min(breachRate, 100),
      status: avgDays >= slaTarget ? "breached" : avgDays >= slaTarget * 0.75 ? "at-risk" : "on-track",
    };
  }).sort((a, b) => b.slaUsedPct - a.slaUsedPct);

  res.json(result);
});

router.get("/", async (req, res) => {
  const { status, department, priority, sortBy, sortOrder } = req.query as Record<string, string>;

  const conditions = [];
  if (status && status !== "all") conditions.push(eq(claimsTable.status, status));
  if (department && department !== "all") conditions.push(eq(claimsTable.department, department));
  if (priority && priority !== "all") conditions.push(eq(claimsTable.priority, priority));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  let orderClause = desc(claimsTable.submittedAt);
  if (sortBy === "amount") orderClause = sortOrder === "asc" ? asc(claimsTable.amount) : desc(claimsTable.amount);
  else if (sortBy === "daysOpen") orderClause = sortOrder === "asc" ? asc(claimsTable.daysOpen) : desc(claimsTable.daysOpen);
  else if (sortBy === "priority") orderClause = sortOrder === "asc" ? asc(claimsTable.priority) : desc(claimsTable.priority);

  const claims = whereClause
    ? await db.select().from(claimsTable).where(whereClause).orderBy(orderClause)
    : await db.select().from(claimsTable).orderBy(orderClause);

  res.json(claims.map(claimToResponse));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    const [claim] = await db.select().from(claimsTable).where(eq(claimsTable.claimNumber, req.params.id)).limit(1);
    if (!claim) return res.status(404).json({ error: "Claim not found" });
    return res.json(claimToResponse(claim));
  }
  const [claim] = await db.select().from(claimsTable).where(eq(claimsTable.id, id)).limit(1);
  if (!claim) return res.status(404).json({ error: "Claim not found" });
  res.json(claimToResponse(claim));
});

const AI_RECOMMENDATIONS: Record<string, { rec: string; confidence: number; summary: string }> = {
  Auto:      { rec: "Approve with standard payout", confidence: 87.4, summary: "Vehicle damage consistent with reported incident. No prior claims in 24 months. Police report corroborates claimant's account. AI recommends approval with standard payout processing." },
  Health:    { rec: "Request additional documentation", confidence: 72.1, summary: "Medical necessity documentation incomplete. Treatment codes align with diagnosis but prior authorization records missing. Request supplemental records from provider before processing." },
  Property:  { rec: "Escalate for senior review", confidence: 61.8, summary: "Property valuation discrepancy detected. Claimed amount exceeds comparable property assessments by 34%. High-resolution damage photos show inconsistencies. Recommend senior adjuster review." },
  Life:      { rec: "Approve — high confidence", confidence: 94.2, summary: "All documentation verified. Policy in good standing for 8 years. Beneficiary designation confirmed. No contestability period concerns. AI strongly recommends approval." },
  Liability: { rec: "Deny — insufficient evidence", confidence: 83.6, summary: "Liability claim lacks sufficient supporting evidence. Third-party statements contradict claimant's account. CCTV footage unavailable. AI recommends denial pending further investigation." },
};

router.post("/", async (req, res) => {
  const { claimantName, type, department, amount, description, priority } = req.body;
  if (!claimantName || !type || !department || !amount || !description || !priority) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const claimNumber = `CLM-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
  const aiData = AI_RECOMMENDATIONS[department] ?? AI_RECOMMENDATIONS.Auto;

  const [claim] = await db.insert(claimsTable).values({
    claimNumber,
    claimantName,
    type,
    department,
    amount: Number(amount),
    description,
    priority,
    status: "Pending",
    aiRecommendation: aiData.rec,
    aiConfidence: aiData.confidence,
    aiSummary: aiData.summary,
    daysOpen: 0,
  }).returning();

  await db.insert(activityTable).values({
    claimNumber,
    action: `New claim submitted by ${claimantName}`,
    actor: claimantName,
    type: "new_claim",
  });

  res.status(201).json(claimToResponse(claim));
});

export default router;
