import { useQuery } from "@tanstack/react-query";
import { Card, Badge, LoadingScreen, ErrorScreen } from "@/components/ui";
import { TrendingUp, TrendingDown, Minus, Target, Users2, BarChart2 } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, Cell, Legend,
} from "recharts";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function fetchComparison() {
  const res = await fetch(`${API_BASE}/api/analytics/comparison?year=2024`);
  if (!res.ok) throw new Error("Failed to fetch comparison data");
  return res.json();
}

export default function Comparison() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["comparison"],
    queryFn: fetchComparison,
  });

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={(error as Error).message} />;
  if (!data) return <ErrorScreen error="No comparison data available" />;

  const { summary, data: rows } = data;

  const inldVoteShare = ((summary.inldTotalVotes / (summary.inldTotalVotes + summary.oppTotalVotes)) * 100).toFixed(1);
  const oppVoteShare = ((summary.oppTotalVotes / (summary.inldTotalVotes + summary.oppTotalVotes)) * 100).toFixed(1);

  const chartData = [
    { label: "INLD Seats", value: summary.winning, fill: "hsl(199 89% 48%)" },
    { label: "Opposition", value: summary.losing, fill: "hsl(27 95% 54%)" },
    { label: "Contested", value: summary.close, fill: "hsl(45 93% 47%)" },
  ];

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="space-y-1">
        <h2 className="text-2xl md:text-3xl font-display text-white text-glow leading-tight">
          INLD vs Opposition
        </h2>
        <p className="text-sm text-muted-foreground font-mono tracking-wider">
          HARYANA 2024 // HEAD-TO-HEAD BATTLE ANALYSIS
        </p>
      </div>

      {/* ── Summary KPIs ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <SummaryCard icon={Target} label="INLD Winning" value={summary.winning} color="text-primary" bg="bg-primary/5" border="border-primary/20" />
        <SummaryCard icon={TrendingDown} label="Currently Losing" value={summary.losing} color="text-rose-400" bg="bg-rose-500/5" border="border-rose-500/20" />
        <SummaryCard icon={Minus} label="Close Contests" value={summary.close} color="text-amber-400" bg="bg-amber-500/5" border="border-amber-500/20" />
        <SummaryCard icon={BarChart2} label="INLD Vote Share" value={`${inldVoteShare}%`} color="text-primary" bg="bg-primary/5" border="border-primary/20" />
        <SummaryCard icon={BarChart2} label="Opp. Vote Share" value={`${oppVoteShare}%`} color="text-orange-400" bg="bg-orange-500/5" border="border-orange-500/20" />
        <SummaryCard icon={Users2} label="Total Seats" value={rows.length} color="text-secondary" bg="bg-secondary/5" border="border-secondary/20" />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Battle Summary Chart */}
        <Card className="h-[280px] flex flex-col">
          <h3 className="font-display text-base text-white mb-4 leading-tight">Seat Battle Summary</h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="label" stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "rgba(10,15,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Vote Share Comparison */}
        <Card className="flex flex-col gap-4">
          <h3 className="font-display text-base text-white leading-tight">Vote Share Comparison</h3>
          <VoteShareBar party="INLD" share={parseFloat(inldVoteShare)} color="bg-primary" textColor="text-primary" />
          <VoteShareBar party="Opposition" share={parseFloat(oppVoteShare)} color="bg-orange-500" textColor="text-orange-400" />
          <div className="grid grid-cols-2 gap-3 mt-2">
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <p className="text-xs font-mono text-muted-foreground">INLD TOTAL VOTES</p>
              <p className="text-lg font-display font-bold text-primary mt-1">{formatNumber(summary.inldTotalVotes)}</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500/5 border border-orange-500/20">
              <p className="text-xs font-mono text-muted-foreground">OPP. TOTAL VOTES</p>
              <p className="text-lg font-display font-bold text-orange-400 mt-1">{formatNumber(summary.oppTotalVotes)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* ── INLD vs Opposition Detail Table ── */}
      <Card className="p-0 overflow-hidden border-t-4 border-t-primary">
        <div className="p-4 border-b border-white/10">
          <h3 className="font-display text-base md:text-lg text-white leading-tight">
            Constituency Battle Table — INLD vs Main Opponent
          </h3>
          <p className="text-xs text-muted-foreground mt-1">Sorted by margin. Close = margin under 6%.</p>
        </div>

        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/10 sticky top-0">
              <tr>
                <th className="px-4 py-3 font-display tracking-wider text-left">Constituency</th>
                <th className="px-4 py-3 font-display tracking-wider text-left hidden sm:table-cell">District</th>
                <th className="px-4 py-3 font-display tracking-wider text-right text-primary">INLD Votes</th>
                <th className="px-4 py-3 font-display tracking-wider text-right text-orange-400">Opp. Votes</th>
                <th className="px-4 py-3 font-display tracking-wider text-left hidden md:table-cell">Opponent</th>
                <th className="px-4 py-3 font-display tracking-wider text-right">Margin</th>
                <th className="px-4 py-3 font-display tracking-wider text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((row: any) => (
                <tr
                  key={row.constituencyId}
                  className={`hover:bg-white/5 transition-colors ${row.status === "close" ? "bg-amber-500/5" : ""}`}
                >
                  <td className="px-4 py-3 font-display text-white text-sm leading-tight" style={{ maxWidth: 160 }}>
                    {row.constituencyName}
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs hidden sm:table-cell" style={{ maxWidth: 120 }}>
                    {row.district}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm text-primary font-semibold">
                    {formatNumber(row.inldVotes)}
                    <span className="text-primary/60 text-xs ml-1">({row.inldVoteShare.toFixed(1)}%)</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm text-orange-400">
                    {formatNumber(row.opponentVotes)}
                    <span className="text-orange-400/60 text-xs ml-1">({row.opponentVoteShare.toFixed(1)}%)</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell" style={{ maxWidth: 120 }}>
                    <div className="text-xs">
                      <span className="font-semibold text-orange-400">{row.opponentParty}</span>
                      <br />
                      <span className="text-white/50">{row.opponentCandidate}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <MarginCell margin={row.margin} totalVotes={row.totalVotesCast} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, color, bg, border }: any) {
  return (
    <Card className={`${bg} ${border} border p-4`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 shrink-0 ${color}`} />
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wide leading-tight">{label}</span>
      </div>
      <p className={`text-xl md:text-2xl font-display font-bold ${color} leading-none`}>{value}</p>
    </Card>
  );
}

function VoteShareBar({ party, share, color, textColor }: any) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5 gap-2">
        <span className={`font-display text-sm font-semibold ${textColor}`}>{party}</span>
        <span className={`font-mono text-sm font-bold ${textColor}`}>{share}%</span>
      </div>
      <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <div className={`h-full ${color} rounded-full transition-all duration-1000`} style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}

function MarginCell({ margin, totalVotes }: { margin: number; totalVotes: number }) {
  const pct = totalVotes > 0 ? ((Math.abs(margin) / totalVotes) * 100).toFixed(1) : "0.0";
  const isPos = margin > 0;
  return (
    <div className={`flex items-center justify-end gap-1 font-mono text-xs font-bold ${isPos ? "text-primary" : "text-rose-400"}`}>
      {isPos ? <TrendingUp className="w-3 h-3 shrink-0" /> : <TrendingDown className="w-3 h-3 shrink-0" />}
      {formatNumber(Math.abs(margin))}
      <span className="text-white/40">({pct}%)</span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "winning") return <Badge variant="success">WINNING</Badge>;
  if (status === "losing") return <Badge variant="danger">LOSING</Badge>;
  return <Badge variant="warning">CLOSE</Badge>;
}
