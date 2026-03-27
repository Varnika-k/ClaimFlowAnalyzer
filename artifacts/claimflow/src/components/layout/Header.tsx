import { Link, useLocation } from "wouter";
import { useAppStore } from "@/lib/store";
import { Moon, Sun, ShieldCheck, LogOut, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const { role, setRole, theme, toggleTheme } = useAppStore();
  const [location] = useLocation();

  if (!role) return null;

  const isOps = role === 'OPERATIONS';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center px-6 md:px-8 max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-2 font-display font-bold text-xl tracking-tight mr-8 text-foreground">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm">
            <ShieldCheck size={20} strokeWidth={2.5} />
          </div>
          ClaimFlow
        </div>

        <nav className="flex items-center space-x-6 text-sm font-medium">
          {isOps && (
            <Link 
              href="/dashboard" 
              className={`transition-colors hover:text-foreground/80 ${location === '/dashboard' ? 'text-foreground' : 'text-foreground/60'}`}
            >
              Dashboard
            </Link>
          )}
          <Link 
            href="/tracking" 
            className={`transition-colors hover:text-foreground/80 ${location === '/tracking' ? 'text-foreground' : 'text-foreground/60'}`}
          >
            Track Claim
          </Link>
          <Link 
            href="/submit" 
            className={`transition-colors hover:text-foreground/80 ${location === '/submit' ? 'text-foreground' : 'text-foreground/60'}`}
          >
            Submit Claim
          </Link>
        </nav>

        <div className="ml-auto flex items-center space-x-4">
          {isOps && (
            <div className="relative">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground relative">
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive animate-pulse" />
              </Button>
            </div>
          )}

          <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-muted-foreground hover:text-foreground">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </Button>

          <div className="h-4 w-px bg-border mx-1"></div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-medium leading-none">
                {isOps ? 'Operations Admin' : 'Customer'}
              </span>
              <span className="text-xs text-muted-foreground">Logged in</span>
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => setRole(null)}
              className="ml-2 border-border/50 hover:bg-destructive/10 hover:text-destructive"
              title="Logout"
            >
              <LogOut size={16} />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
