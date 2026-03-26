import { useGetWinProbability, useGetConstituencyStrength, useGetPartyTrends, useGetAiInsights } from "@workspace/api-client-react";
import { Card, LoadingScreen, ErrorScreen, Badge, Table } from "@/components/ui";
import { BrainCircuit, AlertTriangle, TrendingUp, Compass, Target } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";

const TREND_COLORS = ['hsl(199 89% 48%)', 'hsl(262 83% 58%)', 'hsl(45 93% 47%)', 'hsl(152 69% 31%)', 'hsl(0 84% 60%)'];

export default function Analytics() {
  const { data: winProb, isLoading: winLoad } = useGetWinProbability();
  const { data: strength, isLoading: strLoad } = useGetConstituencyStrength();
  const { data: trends, isLoading: trendLoad } = useGetPartyTrends();
  const { data: insights, isLoading: insightLoad } = useGetAiInsights();

  if (winLoad || strLoad || trendLoad || insightLoad) return <LoadingScreen />;

  // Transform party trends data for Recharts
  const formattedTrends = trends?.years.map(year => {
    const dataPoint: any = { year: year.toString() };
    trends.parties.forEach(party => {
      const match = trends.data.find(d => d.year === year && d.party === party);
      if (match) dataPoint[party] = match.seatsWon;
    });
    return dataPoint;
  }) || [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-display text-white text-glow-primary">Deep Mind Analytics</h2>
        <p className="text-primary font-mono tracking-[0.2em] mt-1 flex items-center gap-2">
          <BrainCircuit className="w-4 h-4" /> AI PREDICTION ENGINE ACTIVE
        </p>
      </div>

      {/* AI Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {insights?.insights.map((insight, idx) => (
          <Card key={insight.id} className="relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${getImpactColor(insight.impact)}`} />
            <div className="flex justify-between items-start mb-3">
              <Badge variant={insight.type === 'opportunity' ? 'success' : insight.type === 'warning' ? 'danger' : 'info'}>
                {insight.type.toUpperCase()}
              </Badge>
              <span className="text-xs font-mono text-muted-foreground">{insight.confidence.toFixed(0)}% CONF</span>
            </div>
            <h4 className="text-lg font-display text-white mb-2 leading-tight">{insight.title}</h4>
            <p className="text-sm text-white/60 leading-relaxed mb-4">{insight.description}</p>
            {insight.constituency && (
              <div className="mt-auto pt-3 border-t border-white/10 flex items-center gap-2 text-xs text-primary font-mono">
                <Target className="w-3 h-3" /> {insight.constituency}
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Analysis */}
        <Card className="h-[450px] flex flex-col">
          <div className="mb-6">
            <h3 className="font-display text-xl text-white">Party Performance Trajectory</h3>
            <p className="text-sm text-muted-foreground">Historical seats won correlation</p>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={formattedTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="year" stroke="rgba(255,255,255,0.4)" fontFamily="Oswald" tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(10, 15, 30, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                  itemStyle={{ fontFamily: 'Oswald' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontFamily: 'Barlow', fontSize: '12px' }} />
                {trends?.parties.map((party, idx) => (
                  <Line key={party} type="monotone" dataKey={party} stroke={TREND_COLORS[idx % TREND_COLORS.length]} strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Constituency Strength Summary */}
        <Card className="flex flex-col">
          <div className="mb-6">
            <h3 className="font-display text-xl text-white">Zone Vulnerability Index</h3>
            <p className="text-sm text-muted-foreground">Distribution of secure vs critical territories</p>
          </div>
          <div className="flex-1 flex flex-col justify-center gap-6">
            <StrengthBar label="SECURE ZONES" count={strength?.summary.strong} total={strength?.data.length} color="bg-emerald-500" text="text-emerald-400" />
            <StrengthBar label="MODERATE ZONES" count={strength?.summary.moderate} total={strength?.data.length} color="bg-amber-500" text="text-amber-400" />
            <StrengthBar label="WEAK ZONES" count={strength?.summary.weak} total={strength?.data.length} color="bg-orange-500" text="text-orange-400" />
            <StrengthBar label="CRITICAL ZONES" count={strength?.summary.critical} total={strength?.data.length} color="bg-rose-500" text="text-rose-400" />
          </div>
        </Card>
      </div>

      {/* Top Predictions Table */}
      <Card className="p-0 overflow-hidden border-t-4 border-t-primary">
        <div className="p-6 border-b border-white/10">
          <h3 className="font-display text-xl text-white">Target Operatives Ranking</h3>
          <p className="text-sm text-muted-foreground mt-1">Candidates with highest calculated win probabilities</p>
        </div>
        <Table headers={["Rank", "Candidate", "Party", "Target Zone", "Win Probability"]}>
          {winProb?.data.slice(0, 10).map((row, idx) => (
            <tr key={idx} className="hover:bg-white/5">
              <td className="px-6 py-4 font-display text-lg text-white/50">#{row.rank}</td>
              <td className="px-6 py-4 font-display text-white">{row.candidateName}</td>
              <td className="px-6 py-4 text-secondary font-bold">{row.party}</td>
              <td className="px-6 py-4 text-white/80">{row.constituencyName}</td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg text-primary text-glow-primary">{row.winProbability.toFixed(1)}%</span>
                  <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden hidden sm:block">
                    <div className="h-full bg-primary" style={{ width: `${row.winProbability}%` }} />
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  );
}

function getImpactColor(impact: string) {
  if (impact === 'high') return 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]';
  if (impact === 'medium') return 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.8)]';
  return 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]';
}

function StrengthBar({ label, count = 0, total = 1, color, text }: { label: string, count?: number, total?: number, color: string, text: string }) {
  const percent = total > 0 ? (count / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between items-end mb-2">
        <span className="font-display tracking-wider text-white/80">{label}</span>
        <span className={`font-mono text-xl ${text}`}>{count}</span>
      </div>
      <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <div className={`h-full ${color} shadow-[0_0_10px_currentColor] transition-all duration-1000`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
