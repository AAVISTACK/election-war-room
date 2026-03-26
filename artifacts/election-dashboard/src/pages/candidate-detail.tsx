import { useGetCandidate } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, Badge, LoadingScreen, ErrorScreen, Button } from "@/components/ui";
import { ArrowLeft, User, Activity, Shield } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function CandidateDetail() {
  const { id } = useParams();
  const { data: candidate, isLoading, error } = useGetCandidate(Number(id));

  if (isLoading) return <LoadingScreen />;
  if (error || !candidate) return <ErrorScreen error={error?.message || "Profile restricted."} />;

  return (
    <div className="space-y-6">
      <Link href="/candidates">
        <button className="text-muted-foreground hover:text-white flex items-center gap-2 text-sm font-display tracking-wider transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> BACK TO DATABASE
        </button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="flex flex-col items-center text-center p-8 border-t-4 border-t-secondary">
            <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-secondary to-primary p-[3px] mb-6 shadow-[0_0_30px_rgba(124,58,237,0.3)]">
              <div className="w-full h-full rounded-full bg-background flex items-center justify-center border-4 border-background overflow-hidden">
                <User className="w-12 h-12 text-white/50" />
              </div>
            </div>
            
            <h1 className="text-3xl font-display text-white mb-2">{candidate.name}</h1>
            <Badge variant="info" className="mb-6 px-4 py-1.5 text-sm">{candidate.party}</Badge>
            
            <div className="w-full space-y-4 pt-6 border-t border-white/10 text-left">
              <div>
                <p className="text-xs text-muted-foreground font-mono">ASSIGNED ZONE</p>
                <p className="text-white font-display text-lg">{candidate.constituencyName || `Zone ${candidate.constituencyId}`}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-mono">GENDER</p>
                  <p className="text-white font-display">{candidate.gender || "UNKN"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-mono">AGE</p>
                  <p className="text-white font-display">{candidate.age || "UNKN"}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <h3 className="font-display text-primary mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4" /> CURRENT STATUS
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-sm font-mono text-white/60">WIN PROBABILITY</span>
                <span className="text-2xl font-display text-white">{formatPercent(candidate.winProbability)}</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary shadow-[0_0_10px_currentColor]"
                  style={{ width: `${candidate.winProbability || 0}%` }}
                />
              </div>
              {candidate.isWinner && (
                <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center gap-3">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm text-emerald-400 font-bold tracking-wide">INCUMBENT STATUS CONFIRMED</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="h-[400px] flex flex-col">
            <h3 className="font-display text-xl text-white mb-6">HISTORICAL PERFORMANCE TRAJECTORY</h3>
            <div className="flex-1 min-h-0">
              {candidate.historicalPerformance && candidate.historicalPerformance.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={candidate.historicalPerformance}>
                    <defs>
                      <linearGradient id="colorShare" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="year" stroke="rgba(255,255,255,0.4)" fontFamily="Oswald" tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(10, 15, 30, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    />
                    <Area type="monotone" dataKey="voteShare" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorShare)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center border border-dashed border-white/10 rounded-xl">
                  <p className="text-muted-foreground font-mono tracking-widest">INSUFFICIENT HISTORICAL DATA</p>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-xl text-white mb-6">LATEST ELECTION METRICS</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-white/5 rounded-xl border border-white/10">
                <p className="text-sm font-mono text-muted-foreground mb-2">VOTES ACQUIRED</p>
                <p className="text-3xl font-display text-white">{formatNumber(candidate.votesReceived)}</p>
              </div>
              <div className="p-6 bg-white/5 rounded-xl border border-white/10">
                <p className="text-sm font-mono text-muted-foreground mb-2">VOTE SHARE</p>
                <p className="text-3xl font-display text-primary text-glow-primary">{formatPercent(candidate.voteSharePercent)}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
