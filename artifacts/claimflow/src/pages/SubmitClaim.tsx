import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateClaim, CreateClaimRequestDepartment, CreateClaimRequestPriority } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { FileUp, Shield, Loader2 } from "lucide-react";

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

// Client-side schema matching backend CreateClaimRequest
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
  const createClaimMutation = useCreateClaim();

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
      await createClaimMutation.mutateAsync({ data });
      toast({
        title: "Claim Submitted Successfully",
        description: "Your claim has been routed to our AI processing queue.",
      });
      form.reset();
      setLocation("/tracking"); // Redirect to tracking or show success
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "There was an error submitting your claim. Please try again.",
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background py-12 px-6 md:px-8">
      <div className="max-w-3xl mx-auto">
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
                        <Input placeholder="John Doe" className="bg-background/50" {...field} />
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
                        <Input placeholder="e.g. Fender Bender, Water Leak" className="bg-background/50" {...field} />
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
                          <SelectTrigger className="bg-background/50">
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
                          <SelectTrigger className="bg-background/50">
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
                        <Input type="number" placeholder="5000" className="bg-background/50" {...field} />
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
                  type="submit" 
                  size="lg" 
                  className="px-8 font-semibold rounded-xl"
                  disabled={createClaimMutation.isPending}
                >
                  {createClaimMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing
                    </>
                  ) : (
                    "Submit Claim"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </motion.div>
      </div>
    </div>
  );
}
