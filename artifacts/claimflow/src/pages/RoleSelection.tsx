import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Building2, UserCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { useEffect } from "react";

export default function RoleSelection() {
  const { setRole, role } = useAppStore();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (role === 'OPERATIONS') setLocation('/dashboard');
    if (role === 'CUSTOMER') setLocation('/tracking');
  }, [role, setLocation]);

  const handleSelectRole = (selectedRole: 'OPERATIONS' | 'CUSTOMER') => {
    setRole(selectedRole);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Background Image & Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Abstract background" 
          className="w-full h-full object-cover opacity-40 dark:opacity-60 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20" />
      </div>

      <div className="relative z-10 w-full max-w-5xl px-6 flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-6 ring-1 ring-primary/20 shadow-2xl shadow-primary/10">
            <ShieldCheck size={40} className="text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-foreground mb-4">
            Welcome to ClaimFlow
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Select your workspace to continue. Experience the next generation of AI-powered insurance operations.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 w-full max-w-3xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          >
            <RoleCard 
              title="Customer Portal" 
              description="Track your existing claims, submit new incidents, and communicate securely."
              icon={<UserCircle size={32} />}
              onClick={() => handleSelectRole('CUSTOMER')}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          >
            <RoleCard 
              title="Operations Dashboard" 
              description="Full administrative access. AI triage, analytics, and claim processing workspace."
              icon={<Building2 size={32} />}
              onClick={() => handleSelectRole('OPERATIONS')}
              featured
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function RoleCard({ 
  title, 
  description, 
  icon, 
  onClick, 
  featured = false 
}: { 
  title: string, 
  description: string, 
  icon: React.ReactNode, 
  onClick: () => void,
  featured?: boolean
}) {
  return (
    <button 
      onClick={onClick}
      className={`
        group relative w-full text-left p-8 rounded-3xl transition-all duration-300
        glass-card hover:-translate-y-1 overflow-hidden
        ${featured ? 'ring-1 ring-primary/30 shadow-primary/5 hover:shadow-primary/10' : 'hover:border-foreground/20'}
      `}
    >
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${featured ? 'from-primary/10 to-transparent' : 'from-foreground/5 to-transparent'}`} />
      
      <div className="relative z-10 flex flex-col h-full">
        <div className={`
          p-4 rounded-2xl w-fit mb-6 transition-colors duration-300
          ${featured ? 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground' : 'bg-muted text-foreground group-hover:bg-foreground group-hover:text-background'}
        `}>
          {icon}
        </div>
        
        <h3 className="text-2xl font-display font-bold text-foreground mb-3">{title}</h3>
        <p className="text-muted-foreground leading-relaxed mb-8 flex-grow">{description}</p>
        
        <div className="flex items-center text-sm font-semibold tracking-wide uppercase">
          <span className={`transition-colors ${featured ? 'text-primary' : 'text-foreground'}`}>Enter Workspace</span>
          <ArrowRight size={16} className={`ml-2 transition-transform duration-300 group-hover:translate-x-1 ${featured ? 'text-primary' : 'text-foreground'}`} />
        </div>
      </div>
    </button>
  );
}
