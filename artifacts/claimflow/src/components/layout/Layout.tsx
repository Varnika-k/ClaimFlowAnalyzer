import { ReactNode } from "react";
import { Header } from "./Header";
import { useAppStore } from "@/lib/store";
import RoleSelection from "@/pages/RoleSelection";

export function Layout({ children }: { children: ReactNode }) {
  const { role } = useAppStore();

  // If no role is selected, show the Role Selection screen fullscreen
  if (!role) {
    return <RoleSelection />;
  }

  // Otherwise, render the main app shell
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
      <Header />
      <main className="flex-1 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
