import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useGetClaims, TrackingStep } from "@workspace/api-client-react";
import { useAppStore } from "@/lib/store";
import { Search, Package, CheckCircle2, Circle, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

function progressForStatus(status: string) {
  switch (status) {
    case "Approved":
    case "Denied":
    case "Closed":
      return 100;
    case "Escalated":
      return 80;
    case "Under Review":
      return 55;
    case "Pending":
    default:
      return 20;
  }
}

function statusVariant(status: string): "default" | "destructive" | "secondary" | "outline" {
  if (status === "Approved") return "default";
  if (status === "Denied") return "destructive";
  if (status === "Closed") return "secondary";
  return "outline";
}

export default function Tracking() {
  const { lastSubmittedClaimNumber } = useAppStore();

  const [search, setSearch] = useState(() => lastSubmittedClaimNumber ?? "CLM-");
  const [submittedSearch, setSubmittedSearch] = useState(() => lastSubmittedClaimNumber ?? "");

  // If a claim was just submitted, auto-run search
  useEffect(() => {
    if (lastSubmittedClaimNumber) {
      setSearch(lastSubmittedClaimNumber);
      setSubmittedSearch(lastSubmittedClaimNumber);
    }
  }, [lastSubmittedClaimNumber]);

  const { data: claims, isLoading } = useGetClaims();

  const claim = claims?.find(c => c.claimNumber === submittedSearch);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedSearch(search);
  };

  const progressPct = claim ? progressForStatus(claim.status) : 0;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background py-12 px-6 md:px-8 flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl text-center mb-10"
      >
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4 text-primary">
          <Package size={32} />
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-3">
          Track Your Claim
        </h1>
        <p className="text-muted-foreground">
          Enter your claim number below for real-time status updates and timeline.
        </p>

        <form onSubmit={handleSearch} className="mt-8 relative max-w-md mx-auto flex items-center">
          <Search className="absolute left-4 text-muted-foreground" size={20} />
          <Input
            data-testid="input-claim-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 pr-24 h-14 text-lg rounded-2xl bg-card border-border/50 shadow-sm focus-visible:ring-primary/20"
            placeholder="e.g. CLM-001-001"
          />
          <Button data-testid="button-track-search" type="submit" className="absolute right-2 h-10 rounded-xl px-4">
            Track
          </Button>
        </form>
      </motion.div>

      {submittedSearch && (
        <motion.div
          key={submittedSearch}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-3xl"
        >
          {isLoading ? (
            <div className="glass-card rounded-3xl p-8 space-y-8">
              <Skeleton className="h-10 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <div className="space-y-4 pt-8">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          ) : !claim ? (
            <div className="glass-card rounded-3xl p-12 text-center border-dashed">
              <Search className="mx-auto text-muted-foreground mb-4" size={48} opacity={0.2} />
              <h3 className="text-xl font-semibold text-foreground mb-2">Claim Not Found</h3>
              <p className="text-muted-foreground">
                We couldn't find a claim matching "{submittedSearch}". Please check the number and try again.
              </p>
            </div>
          ) : (
            <div className="glass-card rounded-3xl overflow-hidden border border-border/50">
              {/* Header */}
              <div className="p-8 border-b border-border/50 bg-muted/10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-foreground mb-1" data-testid="text-tracked-claim-number">
                      {claim.claimNumber}
                    </h2>
                    <p className="text-muted-foreground">
                      {claim.type} • Submitted {format(new Date(claim.submittedAt), 'MMM dd, yyyy')}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Assigned to <span className="font-medium text-foreground">{claim.assignedTo}</span>
                    </p>
                  </div>
                  <Badge variant={statusVariant(claim.status)} className="w-fit text-sm px-3 py-1">
                    {claim.status}
                  </Badge>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium text-muted-foreground px-1">
                    <span>Received</span>
                    <span>Processing</span>
                    <span>Decision</span>
                  </div>
                  <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    />
                  </div>
                  <p className="text-right text-xs text-muted-foreground">{progressPct}% complete</p>
                </div>
              </div>

              {/* Timeline */}
              <div className="p-8">
                <h3 className="font-semibold text-foreground mb-6">Activity Timeline</h3>
                <div className="relative space-y-0">
                  {/* Vertical line */}
                  <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gradient-to-b from-border via-border/50 to-transparent" />

                  {claim.trackingSteps?.map((step: TrackingStep, index: number) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + index * 0.07 }}
                      className="relative flex items-start gap-6 pb-8 last:pb-0"
                    >
                      {/* Icon */}
                      <div className={`
                        relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-4 shrink-0 transition-colors
                        ${step.status === 'completed'
                          ? 'bg-primary text-primary-foreground border-primary'
                          : step.status === 'current'
                            ? 'bg-background border-primary text-primary ring-4 ring-primary/20'
                            : 'bg-muted text-muted-foreground border-border'}
                      `}>
                        {step.status === 'completed'
                          ? <CheckCircle2 size={18} />
                          : step.status === 'current'
                            ? <Clock size={18} className="animate-pulse" />
                            : <Circle size={18} />}
                      </div>

                      {/* Content */}
                      <div className={`flex-1 glass p-4 rounded-2xl transition-colors ${step.status === 'current' ? 'border-primary/30 bg-primary/5' : 'hover:border-foreground/20'}`}>
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`font-semibold ${step.status === 'pending' ? 'text-muted-foreground' : 'text-foreground'}`}>
                            {step.label}
                            {step.status === 'current' && (
                              <span className="ml-2 text-xs font-normal text-primary">• In progress</span>
                            )}
                          </h4>
                          {step.date && (
                            <span className="text-xs text-muted-foreground font-mono">
                              {format(new Date(step.date), 'MMM dd')}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
