import { useState } from "react";
import { useGetConstituencies } from "@workspace/api-client-react";
import { Card, Input, Select, Badge, Table, Button, LoadingScreen, ErrorScreen } from "@/components/ui";
import { Search, Filter, ArrowRight } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";
import { Link } from "wouter";

export default function Constituencies() {
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useGetConstituencies({ search, state, page, limit: 20 });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display text-white text-glow">Constituency Matrix</h2>
          <p className="text-muted-foreground font-mono tracking-wider mt-1">TACTICAL REGION OVERVIEW</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input 
              placeholder="Search regions..." 
              className="pl-10 w-64"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select 
            className="w-40" 
            value={state} 
            onChange={(e) => { setState(e.target.value); setPage(1); }}
          >
            <option value="">All States</option>
            <option value="UP">Uttar Pradesh</option>
            <option value="MH">Maharashtra</option>
            <option value="BR">Bihar</option>
            <option value="WB">West Bengal</option>
          </Select>
        </div>
      </div>

      <Card className="p-0 overflow-hidden border-white/10">
        {isLoading ? (
          <div className="p-12"><LoadingScreen /></div>
        ) : error ? (
          <div className="p-12"><ErrorScreen error={error.message} /></div>
        ) : (
          <>
            <Table headers={["Constituency", "State", "Turnout", "Current Holder", "Margin", "AI Strength", "Action"]}>
              {data?.data.map((row) => (
                <tr key={row.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-display tracking-wide text-white group-hover:text-primary transition-colors">{row.name}</div>
                    <div className="text-xs text-muted-foreground">{row.district || "—"}</div>
                  </td>
                  <td className="px-6 py-4 text-white/80">{row.state}</td>
                  <td className="px-6 py-4 font-mono text-primary">{formatPercent(row.turnoutPercent)}</td>
                  <td className="px-6 py-4">
                    {row.winningParty ? (
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-secondary"></span>
                        <span className="text-white/90">{row.winningParty}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-white/70 font-mono">{formatNumber(row.margin)}</td>
                  <td className="px-6 py-4">
                    <StrengthBadge score={row.strengthScore} />
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/constituencies/${row.id}`}>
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
                NO ZONES MATCH PARAMETERS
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

function StrengthBadge({ score }: { score?: number | null }) {
  if (score === undefined || score === null) return <Badge variant="default">UNKNOWN</Badge>;
  
  if (score >= 75) return <Badge variant="success">STRONG ({score.toFixed(0)})</Badge>;
  if (score >= 40) return <Badge variant="warning">MODERATE ({score.toFixed(0)})</Badge>;
  return <Badge variant="danger">CRITICAL ({score.toFixed(0)})</Badge>;
}
