import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateClaim, CreateClaimRequestDepartment, CreateClaimRequestPriority } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";
import { FileUp, Shield, Loader2, CheckCircle2, Copy, ArrowRight, ClipboardCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  claimantName: z.string().min(2, "Name must be at least 2 characters."),
  type: z.string().min(2, "Type is required."),
  department: z.nativeEnum(CreateClaimRequestDepartment),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  priority: z.nativeEnum(CreateClaimRequestPriority),
  description: z.string().min(10, "Please provide more details."),
});

type FormValues = z.infer<typeof formSchema>;

export default function SubmitClaim() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { setLastSubmittedClaimNumber } = useAppStore();
  const createClaimMutation = useCreateClaim();
  const [submittedClaim, setSubmittedClaim] = useState<{ claimNumber: string; claimantName: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      claimantName: "",
      type: "",
      amount: 0,
      description: "",
      department: CreateClaimRequestDepartment.Auto,
      priority: CreateClaimRequestPriority.Medium,
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createClaimMutation.mutateAsync({ data });
      setSubmittedClaim({ claimNumber: result.claimNumber, claimantName: result.claimantName });
      setLastSubmittedClaimNumber(result.claimNumber);
      form.reset();
    } catch {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "There was an error submitting your claim. Please try again.",
      });
    }
  };

  const handleCopy = () => {
    if (!submittedClaim) return;
    navigator.clipboard.writeText(submittedClaim.claimNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTrack = () => {
    setLocation("/tracking");
  };

  const handleNewClaim = () => {
    setSubmittedClaim(null);
    setCopied(false);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background py-12 px-6 md:px-8">
      <div className="max-w-3xl mx-auto">
        <AnimatePresence mode="wait">
          {submittedClaim ? (
            /* ── SUCCESS STATE ── */
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex flex-col items-center text-center"
            >
              {/* Animated checkmark */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 18 }}
                className="mb-6 w-20 h-20 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center"
              >
                <CheckCircle2 size={40} className="text-green-500" strokeWidth={1.5} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mb-8"
              >
                <h1 className="text-3xl font-display font-bold text-foreground mb-2">
                  Claim Submitted Successfully
                </h1>
                <p className="text-muted-foreground">
                  Hello{submittedClaim.claimantName ? `, ${submittedClaim.claimantName}` : ""}. Your claim is now in our AI processing queue and will be reviewed shortly.
                </p>
              </motion.div>

              {/* Claim ID Card */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="w-full glass-card rounded-2xl p-8 border border-green-500/20 bg-green-500/5 mb-6"
              >
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
                  Your Claim Reference Number
                </p>
                <div className="flex items-center justify-center gap-4 mb-4">
                  <span
                    data-testid="text-claim-number"
                    className="font-mono text-2xl md:text-3xl font-bold text-foreground tracking-widest bg-background/60 px-6 py-3 rounded-xl border border-border/50"
                  >
                    {submittedClaim.claimNumber}
                  </span>
                  <Button
                    data-testid="button-copy-claim-id"
                    variant="outline"
                    size="icon"
                    onClick={handleCopy}
                    className="shrink-0 border-border/50"
                    title="Copy Claim ID"
                  >
                    {copied ? <ClipboardCheck size={16} className="text-green-500" /> : <Copy size={16} />}
                  </Button>
                </div>
                {copied && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-green-500 font-medium"
                  >
                    Copied to clipboard!
                  </motion.p>
                )}
                <p className="text-xs text-muted-foreground mt-3">
                  Save this ID to track your claim status at any time.
                </p>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="flex flex-col sm:flex-row gap-3 w-full"
              >
                <Button
                  data-testid="button-track-claim"
                  size="lg"
                  className="flex-1 font-semibold rounded-xl"
                  onClick={handleTrack}
                >
                  Track Your Claim
                  <ArrowRight size={16} className="ml-2" />
                </Button>
                <Button
                  data-testid="button-submit-another"
                  variant="outline"
                  size="lg"
                  className="flex-1 rounded-xl border-border/50"
                  onClick={handleNewClaim}
                >
                  Submit Another Claim
                </Button>
              </motion.div>
            </motion.div>
          ) : (
            /* ── FORM STATE ── */
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-primary/10 text-primary rounded-lg">
                    <FileUp size={24} />
                  </div>
                  <h1 className="text-3xl font-display font-bold text-foreground">Submit New Claim</h1>
                </div>
                <p className="text-muted-foreground ml-11">
                  Provide the details below. Our AI systems will pre-process this submission for faster resolution.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card rounded-3xl p-8 md:p-10 border border-border/50"
              >
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="claimantName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground">Full Name</FormLabel>
                            <FormControl>
                              <Input data-testid="input-claimant-name" placeholder="John Doe" className="bg-background/50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground">Incident Type</FormLabel>
                            <FormControl>
                              <Input data-testid="input-incident-type" placeholder="e.g. Fender Bender, Water Leak" className="bg-background/50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="department"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground">Policy Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-department" className="bg-background/50">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {Object.values(CreateClaimRequestDepartment).map(d => (
                                  <SelectItem key={d} value={d}>{d}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="priority"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground">Urgency</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-priority" className="bg-background/50">
                                  <SelectValue placeholder="Select urgency" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {Object.values(CreateClaimRequestPriority).map(p => (
                                  <SelectItem key={p} value={p}>{p}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-foreground">Estimated Amount ($)</FormLabel>
                            <FormControl>
                              <Input data-testid="input-amount" type="number" placeholder="5000" className="bg-background/50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-foreground">Incident Description</FormLabel>
                          <FormControl>
                            <Textarea
                              data-testid="input-description"
                              placeholder="Provide a detailed account of the incident..."
                              className="min-h-[120px] bg-background/50 resize-y"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            This text will be analyzed by our AI to expedite processing.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="pt-4 flex items-center justify-between border-t border-border/50">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Shield size={14} className="mr-2" />
                        Secure SSL Submission
                      </div>
                      <Button
                        data-testid="button-submit-claim"
                        type="submit"
                        size="lg"
                        className="px-8 font-semibold rounded-xl"
                        disabled={createClaimMutation.isPending}
                      >
                        {createClaimMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing…
                          </>
                        ) : (
                          "Submit Claim"
                        )}
                      </Button>
                    </div>
                  </form>
                </Form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
