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
  Hexagon
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Command Center", icon: Activity },
    { href: "/constituencies", label: "Constituencies", icon: Map },
    { href: "/candidates", label: "Candidates", icon: Users },
    { href: "/analytics", label: "AI Analytics", icon: BrainCircuit },
    { href: "/sentiment", label: "Sentiment Net", icon: MessageSquare },
    { href: "/upload", label: "Data Ingestion", icon: UploadCloud },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card/80 backdrop-blur-2xl border-r border-white/10 w-64">
      <div className="p-6 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/50 shadow-[0_0_15px_rgba(0,212,255,0.3)]">
          <Hexagon className="text-primary w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display font-bold text-lg leading-tight text-white tracking-wide">WAR ROOM</h1>
          <p className="text-[10px] text-primary tracking-[0.2em] font-mono">SYSTEM ACTIVE</p>
        </div>
      </div>
      
      <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} onClick={() => setIsMobileOpen(false)}>
              <div className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 cursor-pointer group relative overflow-hidden",
                isActive ? "bg-primary/10 border border-primary/30" : "hover:bg-white/5 border border-transparent"
              )}>
                {isActive && (
                  <motion.div 
                    layoutId="activeNav" 
                    className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent opacity-50"
                  />
                )}
                <item.icon className={cn(
                  "w-5 h-5 relative z-10 transition-colors duration-300", 
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-white"
                )} />
                <span className={cn(
                  "font-display tracking-wider relative z-10 transition-colors duration-300",
                  isActive ? "text-white text-shadow-glow" : "text-muted-foreground group-hover:text-white"
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full shadow-[0_0_10px_rgba(0,212,255,0.8)]" />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          <span className="text-xs font-mono text-emerald-400/80">NEURAL NET: ONLINE</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block h-full z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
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
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <img 
          src={`${import.meta.env.BASE_URL}images/cyber-bg.png`}
          alt="Cyber Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none mix-blend-screen"
        />
        
        <header className="h-16 border-b border-white/10 bg-card/50 backdrop-blur-md flex items-center justify-between px-4 md:px-8 relative z-10">
          <button 
            className="md:hidden p-2 rounded-lg hover:bg-white/10 text-white"
            onClick={() => setIsMobileOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="hidden md:flex items-center gap-2">
            <div className="h-1 w-12 bg-primary/50 rounded-full" />
            <div className="h-1 w-4 bg-secondary/50 rounded-full" />
            <div className="h-1 w-2 bg-accent/50 rounded-full" />
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-display text-white">OPERATOR_01</p>
              <p className="text-[10px] text-muted-foreground font-mono">CLEARANCE: MAX</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary p-[2px]">
              <div className="w-full h-full rounded-full bg-background border border-white/20 flex items-center justify-center overflow-hidden">
                <Users className="w-5 h-5 text-white/70" />
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto relative z-10 p-4 md:p-8">
          <div className="max-w-7xl mx-auto pb-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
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
