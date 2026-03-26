import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Card, LoadingScreen, ErrorScreen, Badge } from "@/components/ui";
import { Map, Users, BarChart3, Target, ShieldAlert, Cpu, BrainCircuit, TrendingUp, AlertTriangle } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";
import {
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from "recharts";
import { Link } from "wouter";

const PARTY_COLORS: Record<string, string> = {
  INLD: "hsl(199 89% 48%)",
  BJP:  "hsl(27 95% 54%)",
  INC:  "hsl(217 91% 60%)",
  JJP:  "hsl(262 83% 58%)",
  AAP:  "hsl(152 69% 40%)",
  BSP:  "hsl(280 68% 55%)",
};
const FALLBACK_COLORS = [
  "hsl(199 89% 48%)", "hsl(27 95% 54%)", "hsl(217 91% 60%)",
  "hsl(262 83% 58%)", "hsl(152 69% 40%)",
];

export default function Dashboard() {
  const { data, isLoading, error } = useGetDashboardSummary();

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error.message} />;
  if (!data) return <ErrorScreen error="No data available" />;

  const pieData = data.topParties.map(p => ({ name: p.party, value: p.winCount }));
  const totalSeats = data.topParties.reduce((s, p) => s + p.winCount, 0);

  // INLD vs opposition comparison from topParties
  const inldEntry = data.topParties.find(p => p.party === "INLD");
  const bjpEntry  = data.topParties.find(p => p.party === "BJP");
  const incEntry  = data.topParties.find(p => p.party === "INC");

  const compBarData = data.topParties.map(p => ({
    party: p.party,
    seats: p.winCount,
    fill: PARTY_COLORS[p.party] ?? FALLBACK_COLORS[0],
  }));

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="space-y-1">
        <h2 className="text-2xl md:text-3xl font-display text-white text-glow leading-tight">
          Haryana Command Center
        </h2>
        <p className="text-sm text-muted-foreground font-mono tracking-wider">
          INLD WAR ROOM // LIVE TELEMETRY // {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
        </p>
      </div>

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard title="State" value="Haryana"          icon={Map}        color="text-primary" />
        <KpiCard title="Constituencies"  value={formatNumber(data.totalConstituencies)} icon={Target} color="text-secondary" />
        <KpiCard title="Candidates"      value={formatNumber(data.totalCandidates)}     icon={Users}  color="text-accent" />
        <KpiCard title="Avg Turnout"     value={formatPercent(data.avgTurnout)}         icon={BarChart3} color="text-emerald-400" />
        <KpiCard title="INLD Strongholds" value={data.strongConstituencies}             icon={ShieldAlert} color="text-primary" />
        <KpiCard title="Critical Zones"  value={data.weakConstituencies}               icon={AlertTriangle} color="text-destructive" />
      </div>

      {/* ── INLD vs Opposition Quick Scores ── */}
      {(inldEntry || bjpEntry || incEntry) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <PartyScoreCard
            party="INLD" seats={inldEntry?.winCount ?? 0}
            color="text-primary" border="border-primary/30" bg="bg-primary/5"
            label="Our Party"
          />
          <PartyScoreCard
            party="BJP" seats={bjpEntry?.winCount ?? 0}
            color="text-orange-400" border="border-orange-500/30" bg="bg-orange-500/5"
            label="Opposition"
          />
          <PartyScoreCard
            party="INC" seats={incEntry?.winCount ?? 0}
            color="text-blue-400" border="border-blue-500/30" bg="bg-blue-500/5"
            label="Opposition"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Seats Distribution Pie */}
        <Card className="flex flex-col h-[380px]">
          <h3 className="font-display text-base md:text-lg mb-4 text-white leading-tight">
            Seat Distribution — Haryana 2024
          </h3>
          <div className="flex-1 relative min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%" cy="45%"
                  innerRadius={70} outerRadius={110}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, i) => {
                    const fill = PARTY_COLORS[entry.name] ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length];
                    return (
                      <Cell key={`cell-${i}`} fill={fill}
                        style={{ filter: `drop-shadow(0 0 6px ${fill})` }} />
                    );
                  })}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "rgba(10,15,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                  itemStyle={{ color: "#fff", fontFamily: "Oswald", fontSize: "13px" }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontFamily: "Barlow", fontSize: "12px", paddingTop: "8px" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ top: "-8%" }}>
              <span className="text-3xl font-display text-white text-glow">{totalSeats}</span>
              <span className="text-[10px] text-muted-foreground font-mono">TOTAL SEATS</span>
            </div>
          </div>
        </Card>

        {/* Party Vote Comparison Bar Chart */}
        <Card className="flex flex-col h-[380px]">
          <h3 className="font-display text-base md:text-lg mb-4 text-white leading-tight">
            Party Seat Count — INLD vs Opposition
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compBarData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="party"
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={12}
                  fontFamily="Oswald"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  contentStyle={{ backgroundColor: "rgba(10,15,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                  itemStyle={{ color: "#fff", fontFamily: "Oswald" }}
                />
                <Bar dataKey="seats" radius={[4, 4, 0, 0]}>
                  {compBarData.map((entry, i) => (
                    <Cell key={`cell-${i}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* ── AI Intelligence Module ── */}
      <Card className="border-primary/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <Cpu className="w-28 h-28 text-primary" />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/50 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(0,212,255,0.3)]">
            <BrainCircuit className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h3 className="text-lg md:text-xl font-display text-primary text-glow-primary leading-tight">
                AI STRATEGIC INSIGHTS
              </h3>
              <Badge variant="info" className="animate-pulse shrink-0">ACTIVE</Badge>
            </div>
            <p className="text-sm md:text-base text-white/80 leading-relaxed">
              Neural network identified <strong className="text-white">{data.aiInsightCount}</strong> strategic vectors from Haryana field data.{" "}
              {data.weakConstituencies > 8
                ? "Immediate action needed in critical zones — mobilize ground teams."
                : "INLD positioning stable across primary fronts — focus on swing seats."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/analytics">
                <button className="px-5 py-2 bg-primary/20 border border-primary/50 rounded-xl text-primary text-sm font-display tracking-wider hover:bg-primary/30 transition-all hover:shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                  DEEP ANALYSIS
                </button>
              </Link>
              <Link href="/constituencies">
                <button className="px-5 py-2 bg-transparent border border-white/20 rounded-xl text-white text-sm font-display tracking-wider hover:bg-white/10 transition-all">
                  VIEW ZONES
                </button>
              </Link>
              <Link href="/analytics#comparison">
                <button className="px-5 py-2 bg-secondary/10 border border-secondary/40 rounded-xl text-secondary text-sm font-display tracking-wider hover:bg-secondary/20 transition-all">
                  INLD VS OPPOSITION
                </button>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function KpiCard({
  title, value, icon: Icon, color,
}: { title: string; value: string | number; icon: any; color: string }) {
  return (
    <Card className="p-4 flex flex-col gap-3 glass-panel-interactive group">
      <div className="flex justify-between items-start gap-2">
        <span className="text-[10px] sm:text-xs font-mono text-muted-foreground uppercase tracking-wider leading-tight">{title}</span>
        <Icon className={`w-4 h-4 shrink-0 ${color} opacity-70 group-hover:opacity-100 transition-all duration-300`} />
      </div>
      <div className={`text-xl sm:text-2xl font-display text-white font-bold leading-none ${color}`}>
        {value}
      </div>
    </Card>
  );
}

function PartyScoreCard({
  party, seats, color, border, bg, label,
}: { party: string; seats: number; color: string; border: string; bg: string; label: string }) {
  return (
    <Card className={`${bg} ${border} border`}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
          <p className={`text-xl font-display font-bold ${color} leading-tight mt-1`}>{party}</p>
        </div>
        <div className="text-right shrink-0">
          <p className={`text-3xl font-display font-bold ${color}`}>{seats}</p>
          <p className="text-xs text-muted-foreground font-mono">SEATS</p>
        </div>
      </div>
    </Card>
  );
}
