import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Card, LoadingScreen, ErrorScreen, Badge } from "@/components/ui";
import { Map, Users, BarChart3, Target, ShieldAlert, Cpu, BrainCircuit } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Link } from "wouter";

const COLORS = ['hsl(199 89% 48%)', 'hsl(262 83% 58%)', 'hsl(45 93% 47%)', 'hsl(152 69% 31%)', 'hsl(316 73% 52%)'];

export default function Dashboard() {
  const { data, isLoading, error } = useGetDashboardSummary();

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error.message} />;
  if (!data) return <ErrorScreen error="No data available" />;

  const pieData = data.topParties.map(p => ({
    name: p.party,
    value: p.winCount
  }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-display text-white text-glow">Global Overview</h2>
        <p className="text-muted-foreground font-mono mt-1 tracking-wider">LIVE TELEMETRY // {new Date().toLocaleDateString()}</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="States Active" value={data.totalStates} icon={Map} color="text-primary" />
        <KpiCard title="Constituencies" value={formatNumber(data.totalConstituencies)} icon={Target} color="text-secondary" />
        <KpiCard title="Tracked Candidates" value={formatNumber(data.totalCandidates)} icon={Users} color="text-accent" />
        <KpiCard title="Avg Turnout" value={formatPercent(data.avgTurnout)} icon={BarChart3} color="text-emerald-400" />
        <KpiCard title="Strongholds" value={data.strongConstituencies} icon={ShieldAlert} color="text-primary" />
        <KpiCard title="Critical Zones" value={data.weakConstituencies} icon={ShieldAlert} color="text-destructive" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seats Distribution Chart */}
        <Card className="flex flex-col h-[400px]">
          <h3 className="font-display text-lg mb-4 text-white">Projected Seats Distribution</h3>
          <div className="flex-1 relative min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ filter: `drop-shadow(0px 0px 8px ${COLORS[index % COLORS.length]})` }} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10, 15, 30, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                  itemStyle={{ color: '#fff', fontFamily: 'Oswald' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-display text-white text-glow">{data.totalConstituencies}</span>
              <span className="text-xs text-muted-foreground font-mono">TOTAL SEATS</span>
            </div>
          </div>
        </Card>

        {/* Party Performance Bar Chart */}
        <Card className="flex flex-col h-[400px]">
          <h3 className="font-display text-lg mb-4 text-white">Party Candidate Volume</h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topParties} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="party" stroke="rgba(255,255,255,0.4)" fontSize={12} fontFamily="Oswald" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'rgba(10, 15, 30, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                  {data.topParties.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* AI Intelligence Module */}
      <Card className="border-primary/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Cpu className="w-32 h-32 text-primary" />
        </div>
        <div className="relative z-10 flex items-start gap-6">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/50 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(0,212,255,0.3)]">
            <BrainCircuit className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-display text-primary text-glow-primary flex items-center gap-3">
              AI STRATEGIC INSIGHTS
              <Badge variant="info" className="animate-pulse">ACTIVE</Badge>
            </h3>
            <p className="mt-2 text-white/80 leading-relaxed max-w-3xl">
              Neural network has identified <strong className="text-white">{data.aiInsightCount}</strong> new strategic vectors based on recent data ingestion. {data.weakConstituencies > 10 ? "Immediate attention required in critical zones." : "Current positioning stable across primary fronts."}
            </p>
            <div className="mt-6 flex gap-4">
              <Link href="/analytics">
                <button className="px-6 py-2 bg-primary/20 border border-primary/50 rounded-xl text-primary font-display tracking-wider hover:bg-primary/30 transition-all hover:shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                  VIEW DEEP ANALYSIS
                </button>
              </Link>
              <Link href="/constituencies">
                <button className="px-6 py-2 bg-transparent border border-white/20 rounded-xl text-white font-display tracking-wider hover:bg-white/10 transition-all">
                  BROWSE ZONES
                </button>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: any, color: string }) {
  return (
    <Card className="p-5 flex flex-col gap-4 glass-panel-interactive group">
      <div className="flex justify-between items-start">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{title}</span>
        <Icon className={`w-5 h-5 ${color} opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300`} />
      </div>
      <div className={`text-3xl font-display text-white ${color.replace('text-', 'text-glow-')}`}>
        {value}
      </div>
    </Card>
  );
}
