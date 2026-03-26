import { useState } from "react";
import { useGetConstituencies } from "@workspace/api-client-react";
import { Card, Input, Select, Badge, Table, Button, LoadingScreen, ErrorScreen } from "@/components/ui";
import { Search, ArrowRight, MapPin } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";
import { Link } from "wouter";

const PARTY_COLORS: Record<string, string> = {
  INLD: "text-primary",
  BJP:  "text-orange-400",
  INC:  "text-blue-400",
  JJP:  "text-purple-400",
  AAP:  "text-emerald-400",
};

const DISTRICT_LIST = [
  "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad",
  "Gurugram", "Hisar", "Jhajjar", "Jind", "Kaithal",
  "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal",
  "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa",
  "Sonipat", "Yamunanagar",
];

export default function Constituencies() {
  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useGetConstituencies({
    search,
    state: "Haryana",
    page,
    limit: 20,
  });

  const filtered = district
    ? { ...data, data: (data?.data ?? []).filter(r => r.district === district) }
    : data;

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl md:text-3xl font-display text-white text-glow leading-tight">
            Haryana Constituency Matrix
          </h2>
          <p className="text-sm text-muted-foreground font-mono tracking-wider">
            90 ASSEMBLY SEATS // HARYANA STATE // INLD TACTICAL OVERVIEW
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input
              placeholder="Search constituency..."
              className="pl-9 w-full sm:w-56"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select
            className="w-full sm:w-44"
            value={district}
            onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
          >
            <option value="">All Districts</option>
            {DISTRICT_LIST.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </Select>
        </div>
      </div>

      {/* ── Summary Badges ── */}
      <div className="flex flex-wrap gap-2">
        <Badge variant="info">
          <MapPin className="w-3 h-3 inline mr-1" />Haryana
        </Badge>
        <Badge variant="success">Showing {filtered?.data?.length ?? 0} of {filtered?.total ?? data?.total ?? 0} seats</Badge>
        {district && <Badge variant="warning">{district} District</Badge>}
      </div>

      {/* ── Table ── */}
      <Card className="p-0 overflow-hidden border-white/10">
        {isLoading ? (
          <div className="p-12"><LoadingScreen /></div>
        ) : error ? (
          <div className="p-12"><ErrorScreen error={error.message} /></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="px-4 py-4 font-display tracking-wider">Constituency</th>
                    <th className="px-4 py-4 font-display tracking-wider hidden sm:table-cell">District</th>
                    <th className="px-4 py-4 font-display tracking-wider">Turnout</th>
                    <th className="px-4 py-4 font-display tracking-wider">Holding Party</th>
                    <th className="px-4 py-4 font-display tracking-wider hidden md:table-cell">Winning Margin</th>
                    <th className="px-4 py-4 font-display tracking-wider">AI Score</th>
                    <th className="px-4 py-4 font-display tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(filtered?.data ?? []).map((row) => (
                    <tr key={row.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="font-display tracking-wide text-white group-hover:text-primary transition-colors text-sm leading-tight">
                          {row.name}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5 sm:hidden">{row.district || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-white/70 hidden sm:table-cell text-sm">{row.district || "—"}</td>
                      <td className="px-4 py-3 font-mono text-primary text-sm">{formatPercent(row.turnoutPercent)}</td>
                      <td className="px-4 py-3">
                        {row.winningParty ? (
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${getPartyDot(row.winningParty)}`} />
                            <span className={`font-semibold text-sm ${PARTY_COLORS[row.winningParty] ?? "text-white/90"}`}>
                              {row.winningParty}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-white/70 font-mono text-sm hidden md:table-cell">
                        {formatNumber(row.margin)}
                      </td>
                      <td className="px-4 py-3">
                        <StrengthBadge score={row.strengthScore} />
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/constituencies/${row.id}`}>
                          <Button variant="ghost" size="sm" className="p-1.5">
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(filtered?.data?.length ?? 0) === 0 && (
              <div className="p-12 text-center text-muted-foreground font-mono text-sm">
                NO ZONES MATCH PARAMETERS
              </div>
            )}

            <div className="p-4 border-t border-white/10 bg-black/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <span className="text-xs font-mono text-muted-foreground">
                SHOWING {filtered?.data?.length ?? 0} OF {filtered?.total ?? data?.total ?? 0} RECORDS
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                  PREV
                </Button>
                <Button variant="outline" size="sm" disabled={(page * 20) >= (data?.total ?? 0)} onClick={() => setPage(p => p + 1)}>
                  NEXT
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function getPartyDot(party: string) {
  const map: Record<string, string> = {
    INLD: "bg-primary", BJP: "bg-orange-400", INC: "bg-blue-400",
    JJP: "bg-purple-400", AAP: "bg-emerald-400",
  };
  return map[party] ?? "bg-secondary";
}

function StrengthBadge({ score }: { score?: number | null }) {
  if (score === undefined || score === null) return <Badge variant="default">—</Badge>;
  if (score >= 70) return <Badge variant="success">{score.toFixed(0)}</Badge>;
  if (score >= 45) return <Badge variant="warning">{score.toFixed(0)}</Badge>;
  return <Badge variant="danger">{score.toFixed(0)}</Badge>;
}
