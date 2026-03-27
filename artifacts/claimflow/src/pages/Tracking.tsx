import { useState } from "react";
import { motion } from "framer-motion";
import { useGetClaims, TrackingStep } from "@workspace/api-client-react";
import { Search, Package, CheckCircle2, Circle, Clock, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function Tracking() {
  const [search, setSearch] = useState("CLM-");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const { data: claims, isLoading } = useGetClaims();
  
  // Naive local search for demonstration. A real app would hit an endpoint by ID/Number.
  const claim = claims?.find(c => c.claimNumber === submittedSearch);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedSearch(search);
  };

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
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 pr-24 h-14 text-lg rounded-2xl bg-card border-border/50 shadow-sm focus-visible:ring-primary/20"
            placeholder="e.g. CLM-2024-001"
          />
          <Button type="submit" className="absolute right-2 h-10 rounded-xl px-4">
            Track
          </Button>
        </form>
      </motion.div>

      {submittedSearch && (
        <motion.div 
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
              <p className="text-muted-foreground">We couldn't find a claim matching "{submittedSearch}". Please check the number and try again.</p>
            </div>
          ) : (
            <div className="glass-card rounded-3xl overflow-hidden border border-border/50">
              {/* Header */}
              <div className="p-8 border-b border-border/50 bg-muted/10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-foreground mb-1">
                      {claim.claimNumber}
                    </h2>
                    <p className="text-muted-foreground">{claim.type} • Submitted {format(new Date(claim.submittedAt), 'MMM dd, yyyy')}</p>
                  </div>
                  <Badge className="w-fit text-sm px-3 py-1 bg-primary text-primary-foreground">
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
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" style={{ width: claim.status === 'Closed' || claim.status === 'Approved' || claim.status === 'Denied' ? '100%' : claim.status === 'Under Review' ? '50%' : '20%' }} />
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="p-8">
                <h3 className="font-semibold text-foreground mb-6">Activity Timeline</h3>
                <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-border before:via-border/50 before:to-transparent">
                  {claim.trackingSteps?.map((step: TrackingStep, index: number) => (
                    <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                      {/* Icon */}
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-colors
                        ${step.status === 'completed' ? 'bg-primary text-primary-foreground' : 
                          step.status === 'current' ? 'bg-background border-primary text-primary ring-4 ring-primary/20' : 
                          'bg-muted text-muted-foreground border-border'}
                      `}>
                        {step.status === 'completed' ? <CheckCircle2 size={18} /> : 
                         step.status === 'current' ? <Clock size={18} className="animate-pulse" /> : 
                         <Circle size={18} />}
                      </div>
                      
                      {/* Content Card */}
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] glass p-4 rounded-2xl group-hover:border-foreground/20 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`font-semibold ${step.status === 'pending' ? 'text-muted-foreground' : 'text-foreground'}`}>
                            {step.label}
                          </h4>
                          {step.date && (
                            <span className="text-xs text-muted-foreground font-mono">
                              {format(new Date(step.date), 'MMM dd')}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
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
