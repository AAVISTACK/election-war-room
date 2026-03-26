import { useState } from "react";
import { useGetCandidates } from "@workspace/api-client-react";
import { Card, Input, Select, Badge, Table, Button, LoadingScreen, ErrorScreen } from "@/components/ui";
import { Search, ArrowRight } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";
import { Link } from "wouter";

export default function Candidates() {
  const [search, setSearch] = useState("");
  const [party, setParty] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useGetCandidates({ search, party, page, limit: 20 });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display text-white text-glow">Operative Database</h2>
          <p className="text-muted-foreground font-mono tracking-wider mt-1">CANDIDATE INTELLIGENCE</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input 
              placeholder="Search operatives..." 
              className="pl-10 w-64"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Input 
            placeholder="Party Code..." 
            className="w-32"
            value={party}
            onChange={(e) => { setParty(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      <Card className="p-0 overflow-hidden border-white/10">
        {isLoading ? (
          <div className="p-12"><LoadingScreen /></div>
        ) : error ? (
          <div className="p-12"><ErrorScreen error={error.message} /></div>
        ) : (
          <>
            <Table headers={["Name / Party", "Region", "Metrics", "AI Win Prob", "Action"]}>
              {data?.data.map((row) => (
                <tr key={row.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-display tracking-wide text-white group-hover:text-primary transition-colors flex items-center gap-2">
                      {row.name}
                      {row.isWinner && <Badge variant="success" className="scale-75">W</Badge>}
                    </div>
                    <div className="text-xs text-secondary mt-1 font-bold">{row.party}</div>
                  </td>
                  <td className="px-6 py-4 text-white/80">
                    <div className="font-display">{row.constituencyName || `Zone ${row.constituencyId}`}</div>
                    <div className="text-xs text-muted-foreground">{row.state || "—"}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-mono text-sm text-white/90">V: {formatNumber(row.votesReceived)}</div>
                    <div className="font-mono text-xs text-primary mt-1">S: {formatPercent(row.voteSharePercent)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <ProbBadge prob={row.winProbability} />
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/candidates/${row.id}`}>
                      <Button variant="ghost" size="sm" className="p-2">
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </Table>
            
            {data?.data.length === 0 && (
              <div className="p-12 text-center text-muted-foreground font-mono">
                NO OPERATIVES FOUND IN DATABASE
              </div>
            )}

            <div className="p-4 border-t border-white/10 bg-black/20 flex items-center justify-between">
              <span className="text-xs font-mono text-muted-foreground">
                SHOWING {data?.data.length || 0} OF {data?.total || 0} RECORDS
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>PREV</Button>
                <Button variant="outline" size="sm" disabled={(page * 20) >= (data?.total || 0)} onClick={() => setPage(p => p + 1)}>NEXT</Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function ProbBadge({ prob }: { prob?: number | null }) {
  if (prob === undefined || prob === null) return <span className="text-muted-foreground font-mono text-sm">CALCULATING...</span>;
  
  const isHigh = prob > 60;
  const isMed = prob > 30;
  
  return (
    <div className="flex items-center gap-3">
      <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full shadow-[0_0_8px_currentColor] ${isHigh ? 'bg-emerald-500 text-emerald-500' : isMed ? 'bg-amber-500 text-amber-500' : 'bg-rose-500 text-rose-500'}`}
          style={{ width: `${prob}%` }}
        />
      </div>
      <span className="font-mono text-sm text-white/90">{prob.toFixed(1)}%</span>
    </div>
  );
}
