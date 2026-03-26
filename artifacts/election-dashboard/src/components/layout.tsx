import { Link, useLocation } from "wouter";
import {
  Activity,
  Map,
  Users,
  BrainCircuit,
  MessageSquare,
  UploadCloud,
  Menu,
  X,
  Hexagon,
  Swords,
  User,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { href: "/",             label: "Command Center",   icon: Activity },
  { href: "/constituencies", label: "Constituencies",  icon: Map },
  { href: "/candidates",   label: "Candidates",       icon: Users },
  { href: "/analytics",    label: "AI Analytics",     icon: BrainCircuit },
  { href: "/comparison",   label: "INLD vs Opposition", icon: Swords },
  { href: "/sentiment",    label: "Sentiment Net",    icon: MessageSquare },
  { href: "/upload",       label: "Data Ingestion",   icon: UploadCloud },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card/80 backdrop-blur-2xl border-r border-white/10 w-64">
      {/* Logo */}
      <div className="p-5 flex items-center gap-3 border-b border-white/10 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/50 shadow-[0_0_15px_rgba(0,212,255,0.3)] shrink-0">
          <Hexagon className="text-primary w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display font-bold text-base leading-tight text-white tracking-wide truncate">INLD WAR ROOM</h1>
          <p className="text-[9px] text-primary tracking-[0.18em] font-mono">HARYANA COMMAND</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} onClick={() => setIsMobileOpen(false)}>
              <div className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 cursor-pointer group relative overflow-hidden",
                isActive
                  ? "bg-primary/10 border border-primary/30"
                  : "hover:bg-white/5 border border-transparent"
              )}>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent opacity-50"
                  />
                )}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-primary rounded-r-full shadow-[0_0_8px_rgba(0,212,255,0.8)]" />
                )}
                <item.icon className={cn(
                  "w-4 h-4 relative z-10 transition-colors duration-300 shrink-0",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-white"
                )} />
                <span className={cn(
                  "font-display tracking-wide text-sm relative z-10 transition-colors duration-300 leading-tight",
                  isActive ? "text-white" : "text-muted-foreground group-hover:text-white"
                )}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Status */}
      <div className="p-3 border-t border-white/10 bg-black/20 shrink-0">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)] shrink-0" />
          <span className="text-[10px] font-mono text-emerald-400/80 truncate">NEURAL NET: ONLINE</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block h-full z-20 shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 z-50 md:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
        <img
          src={`${import.meta.env.BASE_URL}images/cyber-bg.png`}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none mix-blend-screen"
          aria-hidden="true"
        />

        {/* Top Bar */}
        <header className="h-14 border-b border-white/10 bg-card/50 backdrop-blur-md flex items-center justify-between px-4 md:px-6 relative z-10 shrink-0 gap-3">
          <button
            className="md:hidden p-2 rounded-lg hover:bg-white/10 text-white shrink-0"
            onClick={() => setIsMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <div className="h-1 w-10 bg-primary/50 rounded-full" />
            <div className="h-1 w-4 bg-secondary/50 rounded-full" />
            <div className="h-1 w-2 bg-accent/50 rounded-full" />
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-display text-white leading-tight">INLD HARYANA</p>
              <p className="text-[9px] text-muted-foreground font-mono tracking-wider">WAR ROOM ACTIVE</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-secondary p-[1.5px] shrink-0">
              <div className="w-full h-full rounded-full bg-background border border-white/20 flex items-center justify-center">
                <User className="w-4 h-4 text-white/70" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto relative z-10 p-4 md:p-6">
          <div className="max-w-7xl mx-auto pb-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
