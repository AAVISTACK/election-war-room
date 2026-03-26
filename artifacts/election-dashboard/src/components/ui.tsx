import React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass-panel rounded-2xl p-6 relative overflow-hidden group", className)} {...props}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function Button({ 
  className, 
  variant = "primary", 
  size = "md", 
  isLoading, 
  children, 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger",
  size?: "sm" | "md" | "lg",
  isLoading?: boolean 
}) {
  const variants = {
    primary: "bg-primary/10 border border-primary/50 text-primary hover:bg-primary/20 hover:shadow-[0_0_15px_rgba(0,212,255,0.4)]",
    secondary: "bg-secondary/10 border border-secondary/50 text-secondary hover:bg-secondary/20 hover:shadow-[0_0_15px_rgba(124,58,237,0.4)]",
    outline: "bg-transparent border border-border text-foreground hover:border-white/30 hover:bg-white/5",
    ghost: "bg-transparent border-transparent text-muted-foreground hover:text-foreground hover:bg-white/5",
    danger: "bg-destructive/10 border border-destructive/50 text-destructive hover:bg-destructive/20 hover:shadow-[0_0_15px_rgba(255,0,0,0.4)]",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-2.5 text-base",
    lg: "px-8 py-3.5 text-lg font-semibold",
  };

  return (
    <button 
      className={cn(
        "rounded-xl transition-all duration-300 font-display tracking-wider flex items-center justify-center gap-2",
        variants[variant],
        sizes[size],
        isLoading && "opacity-70 cursor-not-allowed",
        className
      )}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "flex w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white placeholder:text-white/30",
        "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50",
        "transition-all duration-300 backdrop-blur-sm",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "flex w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white",
        "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50",
        "transition-all duration-300 backdrop-blur-sm appearance-none",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Badge({ className, variant = "default", children }: { className?: string, variant?: "default" | "success" | "warning" | "danger" | "info", children: React.ReactNode }) {
  const variants = {
    default: "bg-white/10 text-white border-white/20",
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    danger: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    info: "bg-primary/10 text-primary border-primary/30",
  };

  return (
    <span className={cn("px-2.5 py-1 text-xs font-semibold rounded-full border backdrop-blur-md whitespace-nowrap", variants[variant], className)}>
      {children}
    </span>
  );
}

export function Table({ headers, children }: { headers: string[], children: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-white/10 bg-black/20 backdrop-blur-sm">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/10">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="px-6 py-4 font-display tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function LoadingScreen() {
  return (
    <div className="h-[70vh] flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
        <Loader2 className="w-12 h-12 text-primary animate-spin relative z-10" />
      </div>
      <p className="text-primary font-display tracking-[0.2em] animate-pulse">INITIALIZING NEURAL LINK...</p>
    </div>
  );
}

export function ErrorScreen({ error }: { error?: string }) {
  return (
    <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center border border-destructive/50">
        <span className="text-2xl text-destructive font-bold">!</span>
      </div>
      <h2 className="text-xl font-display text-white">SYSTEM MALFUNCTION</h2>
      <p className="text-muted-foreground">{error || "Failed to retrieve data from the mainframe."}</p>
    </div>
  );
}
