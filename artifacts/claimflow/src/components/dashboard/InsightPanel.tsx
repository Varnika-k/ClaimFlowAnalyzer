import { motion, AnimatePresence } from "framer-motion";
import { useGetClaimById } from "@workspace/api-client-react";
import { X, Sparkles, Clock, AlertTriangle, FileText, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

interface InsightPanelProps {
  claimId: string | null;
  onClose: () => void;
}

export function InsightPanel({ claimId, onClose }: InsightPanelProps) {
  const { data: claim, isLoading } = useGetClaimById(claimId || '', {
    query: { enabled: !!claimId }
  });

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
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.5 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-card border-l border-border/50 shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-border/50">
              <h2 className="font-display font-semibold text-lg flex items-center gap-2">
                <Sparkles className="text-primary" size={18} />
                AI Insight Panel
              </h2>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                <X size={18} />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {isLoading || !claim ? (
                <div className="space-y-6">
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-40 w-full rounded-xl" />
                  <Skeleton className="h-32 w-full rounded-xl" />
                </div>
              ) : (
                <>
                  {/* Header Info */}
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-2xl font-display font-bold text-foreground">
                        {claim.claimNumber}
                      </h3>
                      <Badge variant={claim.status === 'Approved' ? 'default' : claim.status === 'Denied' ? 'destructive' : 'secondary'}>
                        {claim.status}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground">{claim.claimantName} • {claim.type}</p>
                  </div>

                  {/* AI Analysis Section */}
                  <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <Sparkles size={64} />
                    </div>
                    <h4 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                      AI Recommendation
                    </h4>
                    <p className="text-foreground text-lg font-medium leading-tight mb-4">
                      {claim.aiRecommendation}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <CheckCircle2 size={14} className="text-green-500" />
                        Confidence Score
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {(claim.aiConfidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-primary/10">
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {claim.aiSummary}
                      </p>
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass p-4 rounded-xl">
                      <div className="flex items-center gap-2 text-muted-foreground mb-2">
                        <AlertTriangle size={16} />
                        <span className="text-xs font-semibold uppercase">Priority</span>
                      </div>
                      <Badge variant={
                        claim.priority === 'Critical' ? 'destructive' : 
                        claim.priority === 'High' ? 'default' : 
                        'outline'
                      } className="font-mono">
                        {claim.priority}
                      </Badge>
                    </div>
                    <div className={`glass p-4 rounded-xl ${claim.daysOpen > 14 ? 'border-destructive/30 bg-destructive/5' : ''}`}>
                      <div className="flex items-center gap-2 text-muted-foreground mb-2">
                        <Clock size={16} />
                        <span className="text-xs font-semibold uppercase">Duration</span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className={`text-xl font-bold ${claim.daysOpen > 14 ? 'text-destructive' : 'text-foreground'}`}>
                          {claim.daysOpen}
                        </span>
                        <span className="text-xs text-muted-foreground">days open</span>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-foreground border-b border-border/50 pb-2">
                      Claim Details
                    </h4>
                    <dl className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground flex items-center gap-2"><FileText size={14}/> Department</dt>
                        <dd className="font-medium text-foreground">{claim.department}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Claim Amount</dt>
                        <dd className="font-mono font-medium text-foreground">${claim.amount.toLocaleString()}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Submitted</dt>
                        <dd className="font-medium text-foreground">
                          {format(new Date(claim.submittedAt), 'MMM dd, yyyy')}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </>
              )}
            </div>
            
            <div className="p-6 border-t border-border/50 bg-background/50">
              <Button className="w-full font-semibold" size="lg">
                Process Claim
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
