import { db } from "@workspace/db";
import { claimsTable, activityTable } from "@workspace/db/schema";

const sampleClaims = [
  {
    claimNumber: "CLM-001-001",
    claimantName: "Marcus Chen",
    type: "Vehicle Collision",
    department: "Auto",
    amount: 8500,
    description: "Rear-end collision on I-95. Vehicle requires bumper and trunk replacement.",
    status: "Approved",
    priority: "Medium",
    aiRecommendation: "Approve with standard payout",
    aiConfidence: 91.2,
    aiSummary: "Vehicle damage consistent with reported incident. Police report corroborates claimant's account. No prior claims in 24 months. AI recommends approval with standard payout.",
    daysOpen: 12,
  },
  {
    claimNumber: "CLM-001-002",
    claimantName: "Sarah Mitchell",
    type: "Medical Procedure",
    department: "Health",
    amount: 42000,
    description: "Emergency appendectomy and 3-day hospital stay.",
    status: "Under Review",
    priority: "High",
    aiRecommendation: "Request additional documentation",
    aiConfidence: 74.5,
    aiSummary: "Medical necessity documentation partially complete. Treatment codes align with diagnosis but prior authorization records missing. Request supplemental records from provider.",
    daysOpen: 7,
  },
  {
    claimNumber: "CLM-001-003",
    claimantName: "Robert Fontaine",
    type: "Water Damage",
    department: "Property",
    amount: 67200,
    description: "Burst pipe caused flooding in basement and first floor. Structural damage to flooring and walls.",
    status: "Escalated",
    priority: "Critical",
    aiRecommendation: "Escalate for senior review",
    aiConfidence: 58.3,
    aiSummary: "Property valuation discrepancy detected. Claimed amount exceeds comparable assessments by 28%. High-resolution damage photos show inconsistencies. Recommend senior adjuster on-site inspection.",
    daysOpen: 21,
  },
  {
    claimNumber: "CLM-001-004",
    claimantName: "Elena Vasquez",
    type: "Life Insurance",
    department: "Life",
    amount: 250000,
    description: "Beneficiary claim following policyholder death. Policy #LIF-774821.",
    status: "Approved",
    priority: "Low",
    aiRecommendation: "Approve — high confidence",
    aiConfidence: 96.8,
    aiSummary: "All documentation verified. Policy in good standing for 12 years. Beneficiary designation confirmed. No contestability period concerns. AI strongly recommends immediate approval.",
    daysOpen: 5,
  },
  {
    claimNumber: "CLM-001-005",
    claimantName: "James Okonkwo",
    type: "Slip and Fall",
    department: "Liability",
    amount: 18700,
    description: "Customer slip and fall on premises. Claimant alleges negligence in wet floor maintenance.",
    status: "Denied",
    priority: "Medium",
    aiRecommendation: "Deny — insufficient evidence",
    aiConfidence: 82.1,
    aiSummary: "Third-party statements contradict claimant's account. CCTV footage shows wet floor sign was present. Prior similar claim detected in system. AI recommends denial.",
    daysOpen: 18,
  },
  {
    claimNumber: "CLM-001-006",
    claimantName: "Priya Sharma",
    type: "Prescription Drugs",
    department: "Health",
    amount: 3200,
    description: "Monthly prescription coverage for chronic condition management.",
    status: "Pending",
    priority: "Low",
    aiRecommendation: "Approve with standard payout",
    aiConfidence: 88.9,
    aiSummary: "Prescription drugs are covered under plan. Physician authorization on file. No prior abuse detected. Straightforward approval case.",
    daysOpen: 2,
  },
  {
    claimNumber: "CLM-001-007",
    claimantName: "David Armitage",
    type: "Total Loss Vehicle",
    department: "Auto",
    amount: 34500,
    description: "Vehicle totaled in intersection accident. Airbags deployed. Driver uninjured.",
    status: "Under Review",
    priority: "High",
    aiRecommendation: "Request additional documentation",
    aiConfidence: 69.4,
    aiSummary: "Total loss valuation requires independent appraisal. Market value range for vehicle is $31,000-$36,500. Recommend certified appraisal before final settlement offer.",
    daysOpen: 9,
  },
  {
    claimNumber: "CLM-001-008",
    claimantName: "Lisa Thornton",
    type: "Fire Damage",
    department: "Property",
    amount: 185000,
    description: "Kitchen fire spread to living areas. Significant smoke and fire damage throughout.",
    status: "Escalated",
    priority: "Critical",
    aiRecommendation: "Escalate for senior review",
    aiConfidence: 55.7,
    aiSummary: "Claim amount significantly above standard fire damage thresholds. Fire marshal report pending. Arson investigation not excluded. Senior adjuster and forensic accounting review required.",
    daysOpen: 31,
  },
  {
    claimNumber: "CLM-001-009",
    claimantName: "Ahmed Al-Rashid",
    type: "Business Liability",
    department: "Liability",
    amount: 95000,
    description: "Product liability claim. Customer alleges injury from defective product.",
    status: "Pending",
    priority: "High",
    aiRecommendation: "Escalate for senior review",
    aiConfidence: 61.2,
    aiSummary: "Product liability cases require legal review. Evidence of product defect not yet established. Recommend legal counsel involvement before any settlement discussions.",
    daysOpen: 4,
  },
  {
    claimNumber: "CLM-001-010",
    claimantName: "Nancy Wu",
    type: "Disability",
    department: "Health",
    amount: 28000,
    description: "Short-term disability claim following workplace injury. Projected 90-day recovery.",
    status: "Approved",
    priority: "Medium",
    aiRecommendation: "Approve with standard payout",
    aiConfidence: 85.6,
    aiSummary: "Medical documentation supports claimed disability period. Employer confirmation received. Workplace incident report on file. Approve for 90-day benefit period.",
    daysOpen: 8,
  },
  {
    claimNumber: "CLM-001-011",
    claimantName: "Thomas Brennan",
    type: "Hail Damage",
    department: "Auto",
    amount: 6800,
    description: "Hail storm caused significant denting across hood, roof and trunk.",
    status: "Approved",
    priority: "Low",
    aiRecommendation: "Approve with standard payout",
    aiConfidence: 93.1,
    aiSummary: "Weather data confirms significant hail event in claimant's area on reported date. Damage photos consistent with hail pattern. Standard PDR repair estimate validated.",
    daysOpen: 6,
  },
  {
    claimNumber: "CLM-001-012",
    claimantName: "Chloe Beaumont",
    type: "Theft",
    department: "Property",
    amount: 22400,
    description: "Home burglary. Electronics, jewelry and valuables stolen.",
    status: "Under Review",
    priority: "Medium",
    aiRecommendation: "Request additional documentation",
    aiConfidence: 71.8,
    aiSummary: "Police report on file but itemized list of stolen property requires supporting documentation. Receipts or appraisals for high-value items needed. Serial numbers for electronics requested.",
    daysOpen: 14,
  },
];

const sampleActivity = [
  { claimNumber: "CLM-001-008", action: "Claim escalated to senior adjuster — critical threshold exceeded", actor: "System (AI)", type: "escalation" },
  { claimNumber: "CLM-001-004", action: "Claim approved — payment initiated for $250,000", actor: "J. Harrison (Adjuster)", type: "approval" },
  { claimNumber: "CLM-001-005", action: "Claim denied — insufficient evidence of negligence", actor: "K. Simmons (Adjuster)", type: "denial" },
  { claimNumber: "CLM-001-002", action: "Status updated: Pending → Under Review", actor: "P. Rodriguez (Adjuster)", type: "status_change" },
  { claimNumber: "CLM-001-009", action: "New liability claim submitted — legal review required", actor: "Ahmed Al-Rashid", type: "new_claim" },
  { claimNumber: "CLM-001-001", action: "AI confidence updated to 91.2% — approval recommended", actor: "System (AI)", type: "ai_update" },
  { claimNumber: "CLM-001-007", action: "Independent appraisal requested for total loss vehicle", actor: "M. Torres (Adjuster)", type: "status_change" },
  { claimNumber: "CLM-001-003", action: "On-site inspection scheduled for property claim", actor: "L. Davis (Senior Adjuster)", type: "escalation" },
  { claimNumber: "CLM-001-006", action: "New health claim submitted", actor: "Priya Sharma", type: "new_claim" },
  { claimNumber: "CLM-001-010", action: "Claim approved — 90-day disability benefit authorized", actor: "J. Harrison (Adjuster)", type: "approval" },
];

async function seed() {
  console.log("Seeding claims...");
  
  // Clear existing data
  await db.delete(activityTable);
  await db.delete(claimsTable);
  
  // Insert claims
  for (const claim of sampleClaims) {
    const submittedDate = new Date();
    submittedDate.setDate(submittedDate.getDate() - claim.daysOpen);
    
    await db.insert(claimsTable).values({
      ...claim,
      submittedAt: submittedDate,
      updatedAt: new Date(),
    });
  }
  
  // Insert activity
  for (let i = 0; i < sampleActivity.length; i++) {
    const ts = new Date();
    ts.setMinutes(ts.getMinutes() - i * 47);
    await db.insert(activityTable).values({
      ...sampleActivity[i],
      timestamp: ts,
    });
  }
  
  console.log("Seeding complete!");
}

seed().catch(console.error);
