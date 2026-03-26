import { useGetWinProbability, useGetConstituencyStrength, useGetPartyTrends, useGetAiInsights } from "@workspace/api-client-react";
import { Card, LoadingScreen, ErrorScreen, Badge } from "@/components/ui";
import { BrainCircuit, Target, TrendingUp, Shield, AlertCircle } from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, CartesianGrid, Legend, BarChart, Bar, Cell,
} from "recharts";
import { useState } from "react";

const PARTY_COLORS: Record<string, string> = {
  INLD: "hsl(199 89% 48%)",
  BJP:  "hsl(27 95% 54%)",
  INC:  "hsl(217 91% 60%)",
  JJP:  "hsl(262 83% 58%)",
  AAP:  "hsl(152 69% 40%)",
  BSP:  "hsl(280 68% 55%)",
};
const FALLBACK_COLORS = Object.values(PARTY_COLORS);

export default function Analytics() {
  const [activeTab, setActiveTab] = useState<"insights" | "winprob" | "trends" | "strength">("insights");

  const { data: winProb, isLoading: winLoad } = useGetWinProbability({ limit: "30" });
  const { data: strength, isLoading: strLoad } = useGetConstituencyStrength();
  const { data: trends, isLoading: trendLoad } = useGetPartyTrends();
  const { data: insights, isLoading: insightLoad } = useGetAiInsights();

  const isLoading = winLoad || strLoad || trendLoad || insightLoad;
  if (isLoading) return <LoadingScreen />;

  // Filter top candidates — INLD first, then by win prob
  const inldCandidates = winProb?.data.filter(r => r.party === "INLD") ?? [];
  const allTop = winProb?.data.slice(0, 15) ?? [];

  // Format party trends for chart
  const trendChartData = trends?.years.map(year => {
    const dataPoint: Record<string, any> = { year: year.toString() };
    (trends.parties as string[]).forEach(party => {
      const match = trends.data.find((d: any) => d.year === year && d.party === party);
      if (match) dataPoint[party] = match.seatsWon;
    });
    return dataPoint;
  }) ?? [];

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="space-y-1">
        <h2 className="text-2xl md:text-3xl font-display text-white text-glow-primary leading-tight">
          AI Deep Analytics
        </h2>
        <p className="text-sm text-primary font-mono tracking-[0.15em] flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 shrink-0" />
          HARYANA PREDICTION ENGINE // INLD STRATEGIC INTELLIGENCE
        </p>
      </div>

      {/* ── Tab Selector ── */}
      <div className="flex flex-wrap gap-2">
        {([
          { key: "insights",  label: "AI Insights",       icon: BrainCircuit },
          { key: "winprob",   label: "Win Probability",   icon: Target },
          { key: "trends",    label: "Party Trends",      icon: TrendingUp },
          { key: "strength",  label: "Zone Strength",     icon: Shield },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-display tracking-wider transition-all ${
              activeTab === key
                ? "bg-primary/20 border border-primary/50 text-primary shadow-[0_0_10px_rgba(0,212,255,0.2)]"
                : "border border-white/10 text-muted-foreground hover:text-white hover:border-white/30"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── AI Insights Tab ── */}
      {activeTab === "insights" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights?.insights.map((insight) => (
              <Card key={insight.id} className="relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full rounded-l-2xl ${getImpactBg(insight.impact)}`} />
                <div className="pl-3">
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                    <Badge variant={
                      insight.type === "opportunity" ? "success" :
                      insight.type === "warning" ? "danger" : "info"
                    }>
                      {insight.type.toUpperCase()}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground shrink-0">
                      {insight.confidence.toFixed(0)}% CONF
                    </span>
                  </div>
                  <h4 className="text-sm md:text-base font-display text-white mb-2 leading-snug">
                    {insight.title}
                  </h4>
                  <p className="text-xs md:text-sm text-white/60 leading-relaxed">
                    {insight.description}
                  </p>
                  {insight.constituency && (
                    <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-1.5 text-xs text-primary font-mono">
                      <Target className="w-3 h-3 shrink-0" />
                      {insight.constituency}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ── Win Probability Tab ── */}
      {activeTab === "winprob" && (
        <div className="space-y-4">
          {/* INLD Summary */}
          {inldCandidates.length > 0 && (
            <Card className="border-primary/30 bg-primary/5">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/50 flex items-center justify-center">
                  <Target className="w-4 h-4 text-primary" />
                </div>
                <h3 className="font-display text-primary text-base md:text-lg leading-tight">
                  INLD Candidates — Win Probability
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-muted-foreground uppercase border-b border-white/10">
                      <th className="py-2 pr-4 font-display tracking-wider text-left">#</th>
                      <th className="py-2 pr-4 font-display tracking-wider text-left">Candidate</th>
                      <th className="py-2 pr-4 font-display tracking-wider text-left hidden sm:table-cell">Constituency</th>
                      <th className="py-2 pr-4 font-display tracking-wider text-left">Win %</th>
                      <th className="py-2 font-display tracking-wider text-left hidden md:table-cell">Bar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {inldCandidates.slice(0, 10).map((row) => (
                      <tr key={row.candidateId} className="hover:bg-white/5">
                        <td className="py-3 pr-4 text-white/40 font-mono text-xs">#{row.rank}</td>
                        <td className="py-3 pr-4 font-display text-white text-sm leading-tight">{row.candidateName}</td>
                        <td className="py-3 pr-4 text-white/60 text-xs hidden sm:table-cell leading-tight">{row.constituencyName}</td>
                        <td className="py-3 pr-4">
                          <span className="font-mono text-primary font-bold">{row.winProbability.toFixed(1)}%</span>
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${row.winProbability}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* All Parties Table */}
          <Card className="border-t-4 border-t-primary">
            <h3 className="font-display text-base md:text-lg text-white mb-4 leading-tight">
              All Candidates — Ranked by Win Probability
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-muted-foreground uppercase border-b border-white/10">
                    <th className="py-2 pr-4 font-display tracking-wider text-left">Rank</th>
                    <th className="py-2 pr-4 font-display tracking-wider text-left">Candidate</th>
                    <th className="py-2 pr-4 font-display tracking-wider text-left">Party</th>
                    <th className="py-2 pr-4 font-display tracking-wider text-left hidden sm:table-cell">Zone</th>
                    <th className="py-2 font-display tracking-wider text-left">Win %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {allTop.map((row) => (
                    <tr key={row.candidateId} className="hover:bg-white/5">
                      <td className="py-3 pr-4 font-display text-white/40 text-sm">#{row.rank}</td>
                      <td className="py-3 pr-4 font-display text-white text-sm leading-tight">{row.candidateName}</td>
                      <td className="py-3 pr-4">
                        <span className={`font-bold text-sm ${PARTY_COLORS[row.party] ? "" : "text-white/80"}`}
                          style={{ color: PARTY_COLORS[row.party] }}>
                          {row.party}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-white/60 text-xs hidden sm:table-cell leading-tight">{row.constituencyName}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold"
                            style={{ color: PARTY_COLORS[row.party] ?? "#fff" }}>
                            {row.winProbability.toFixed(1)}%
                          </span>
                          <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden hidden sm:block">
                            <div className="h-full rounded-full" style={{
                              width: `${row.winProbability}%`,
                              backgroundColor: PARTY_COLORS[row.party] ?? "#fff",
                            }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── Party Trends Tab ── */}
      {activeTab === "trends" && (
        <div className="space-y-4">
          <Card className="h-[420px] flex flex-col">
            <div className="mb-4 space-y-1">
              <h3 className="font-display text-base md:text-lg text-white leading-tight">
                Party Performance — Haryana 2014 → 2024
              </h3>
              <p className="text-xs text-muted-foreground">Seats won comparison across elections</p>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendChartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="year" stroke="rgba(255,255,255,0.4)" fontFamily="Oswald" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "rgba(10,15,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                    itemStyle={{ fontFamily: "Oswald", fontSize: "13px" }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontFamily: "Barlow", fontSize: "12px" }} />
                  {(trends?.parties as string[] ?? []).map((party, idx) => (
                    <Line
                      key={party}
                      type="monotone"
                      dataKey={party}
                      stroke={PARTY_COLORS[party] ?? FALLBACK_COLORS[idx % FALLBACK_COLORS.length]}
                      strokeWidth={party === "INLD" ? 4 : 2}
                      dot={{ r: party === "INLD" ? 5 : 3, strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Trend Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {(trends?.parties as string[] ?? []).map(party => {
              const latest = trends?.data.filter((d: any) => d.party === party).sort((a: any, b: any) => b.year - a.year)[0];
              return (
                <Card key={party} className="p-4">
                  <p className="text-xs font-mono text-muted-foreground mb-1">2024 SEATS</p>
                  <p className="text-xl font-display font-bold leading-none" style={{ color: PARTY_COLORS[party] ?? "#fff" }}>
                    {latest?.seatsWon ?? "—"}
                  </p>
                  <p className="text-xs font-display text-white/60 mt-1" style={{ color: PARTY_COLORS[party] ?? undefined }}>
                    {party}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Zone Strength Tab ── */}
      {activeTab === "strength" && (
        <div className="space-y-4">
          {/* Summary Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card>
              <h3 className="font-display text-base md:text-lg text-white mb-5 leading-tight">
                Zone Vulnerability Index
              </h3>
              <div className="space-y-4">
                <StrengthBar label="SECURE ZONES" count={strength?.summary.strong} total={strength?.data.length} color="bg-emerald-500" text="text-emerald-400" />
                <StrengthBar label="MODERATE ZONES" count={strength?.summary.moderate} total={strength?.data.length} color="bg-amber-500" text="text-amber-400" />
                <StrengthBar label="WEAK ZONES" count={strength?.summary.weak} total={strength?.data.length} color="bg-orange-500" text="text-orange-400" />
                <StrengthBar label="CRITICAL ZONES" count={strength?.summary.critical} total={strength?.data.length} color="bg-rose-500" text="text-rose-400" />
              </div>
            </Card>

            {/* Strength chart */}
            <Card className="h-[300px] flex flex-col">
              <h3 className="font-display text-base text-white mb-4 leading-tight">Constituency Strength Distribution</h3>
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { cat: "Secure", count: strength?.summary.strong ?? 0, fill: "#10b981" },
                      { cat: "Moderate", count: strength?.summary.moderate ?? 0, fill: "#f59e0b" },
                      { cat: "Weak", count: strength?.summary.weak ?? 0, fill: "#f97316" },
                      { cat: "Critical", count: strength?.summary.critical ?? 0, fill: "#f43f5e" },
                    ]}
                    margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="cat" stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: "rgba(10,15,30,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {[{ fill: "#10b981" }, { fill: "#f59e0b" }, { fill: "#f97316" }, { fill: "#f43f5e" }].map((c, i) => (
                        <Cell key={i} fill={c.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Constituency Strength Table */}
          <Card className="p-0 overflow-hidden">
            <div className="p-4 border-b border-white/10">
              <h3 className="font-display text-base md:text-lg text-white leading-tight">All Constituencies — Strength Scores</h3>
              <p className="text-xs text-muted-foreground mt-1">Haryana 2024 — AI-calculated strength index</p>
            </div>
            <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/10 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 font-display tracking-wider text-left">Constituency</th>
                    <th className="px-4 py-3 font-display tracking-wider text-left hidden sm:table-cell">District</th>
                    <th className="px-4 py-3 font-display tracking-wider text-left">Holding Party</th>
                    <th className="px-4 py-3 font-display tracking-wider text-left hidden md:table-cell">Turnout</th>
                    <th className="px-4 py-3 font-display tracking-wider text-left">AI Score</th>
                    <th className="px-4 py-3 font-display tracking-wider text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(strength?.data ?? []).map((row: any) => (
                    <tr key={row.constituencyId} className="hover:bg-white/5">
                      <td className="px-4 py-3 font-display text-white text-sm leading-tight">{row.constituencyName}</td>
                      <td className="px-4 py-3 text-white/60 text-xs hidden sm:table-cell">{row.district ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-bold" style={{ color: PARTY_COLORS[row.winningParty] ?? "#ffffff99" }}>
                          {row.winningParty ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-primary hidden md:table-cell">
                        {row.turnoutPercent?.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 font-mono text-sm font-bold text-white">{row.strengthScore}</td>
                      <td className="px-4 py-3">
                        <StrengthCategoryBadge cat={row.category} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function getImpactBg(impact: string) {
  if (impact === "high") return "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]";
  if (impact === "medium") return "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]";
  return "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]";
}

function StrengthBar({ label, count = 0, total = 1, color, text }: {
  label: string; count?: number; total?: number; color: string; text: string;
}) {
  const percent = total > 0 ? (count / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5 gap-2">
        <span className="font-display tracking-wider text-white/80 text-sm leading-tight">{label}</span>
        <span className={`font-mono text-lg font-bold shrink-0 ${text}`}>{count}</span>
      </div>
      <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <div className={`h-full ${color} transition-all duration-1000 rounded-full`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function StrengthCategoryBadge({ cat }: { cat: string }) {
  if (cat === "strong") return <Badge variant="success">SECURE</Badge>;
  if (cat === "moderate") return <Badge variant="warning">MODERATE</Badge>;
  if (cat === "weak") return <Badge variant="danger">WEAK</Badge>;
  return <Badge variant="danger" className="bg-rose-700/30 border-rose-700/50">CRITICAL</Badge>;
}
