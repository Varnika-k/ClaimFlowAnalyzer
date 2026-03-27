import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AppProvider } from "@/lib/store";
import { Layout } from "@/components/layout/Layout";

import Dashboard from "@/pages/Dashboard";
import Tracking from "@/pages/Tracking";
import SubmitClaim from "@/pages/SubmitClaim";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    }
  }
});

function Router() {
  return (
    <Layout>
      <Switch>
        {/* The Layout component handles the / route by showing RoleSelection if no role is set, 
            but we need routes for direct navigation when a role IS set. */}
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/tracking" component={Tracking} />
        <Route path="/submit" component={SubmitClaim} />
        
        {/* If user visits root WITH a role, they'll see a blank page without this fallback. 
            A more robust implementation would redirect in useEffect inside Layout, 
            but for now we map root to tracking if they bypass selection. */}
        <Route path="/" component={Tracking} />
        
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
