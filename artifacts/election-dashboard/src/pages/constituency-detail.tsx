import { useGetConstituency } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Card, Badge, Table, LoadingScreen, ErrorScreen, Button } from "@/components/ui";
import { ArrowLeft, Target, Users, MapPin, Activity } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/utils";

export default function ConstituencyDetail() {
  const { id } = useParams();
  const { data: constituency, isLoading, error } = useGetConstituency(Number(id));

  if (isLoading) return <LoadingScreen />;
  if (error || !constituency) return <ErrorScreen error={error?.message || "Not found"} />;

  return (
    <div className="space-y-6">
      <Link href="/constituencies">
        <button className="text-muted-foreground hover:text-white flex items-center gap-2 text-sm font-display tracking-wider transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> BACK TO MATRIX
        </button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-t-4 border-t-primary p-8">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant="info">{constituency.state}</Badge>
                  <span className="text-muted-foreground font-mono text-sm">ID: {constituency.id}</span>
                </div>
                <h1 className="text-4xl font-display text-white text-glow-primary mb-1">{constituency.name}</h1>
                <p className="text-lg text-white/60 font-display tracking-wide">{constituency.district}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-mono text-muted-foreground mb-1">AI STRENGTH RATING</p>
                <div className="text-3xl font-display text-white">
                  {constituency.strengthScore ? constituency.strengthScore.toFixed(1) : "N/A"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 pt-8 border-t border-white/10">
              <div>
                <p className="text-xs text-muted-foreground font-mono mb-1">TOTAL VOTERS</p>
                <p className="text-xl text-white font-display">{formatNumber(constituency.totalVoters)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-mono mb-1">VOTES CAST</p>
                <p className="text-xl text-white font-display">{formatNumber(constituency.totalVotesCast)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-mono mb-1">TURNOUT</p>
                <p className="text-xl text-primary font-display">{formatPercent(constituency.turnoutPercent)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-mono mb-1">WIN MARGIN</p>
                <p className="text-xl text-secondary font-display">{formatNumber(constituency.margin)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-0 overflow-hidden">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-display text-lg text-white">CANDIDATE ROSTER</h3>
            </div>
            <Table headers={["Candidate", "Party", "Votes", "Share", "Win Prob"]}>
              {constituency.candidates?.map((candidate) => (
                <tr key={candidate.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <Link href={`/candidates/${candidate.id}`}>
                      <span className="font-display tracking-wide text-white group-hover:text-primary transition-colors cursor-pointer block">
                        {candidate.name}
                        {candidate.isWinner && <Badge variant="success" className="ml-2 scale-75">INCUMBENT</Badge>}
                      </span>
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-white/80">{candidate.party}</td>
                  <td className="px-6 py-4 font-mono text-white/60">{formatNumber(candidate.votesReceived)}</td>
                  <td className="px-6 py-4 font-mono text-primary">{formatPercent(candidate.voteSharePercent)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${candidate.winProbability && candidate.winProbability > 50 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                          style={{ width: `${candidate.winProbability || 0}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-white/70">{formatPercent(candidate.winProbability)}</span>
                    </div>
                  </td>
                </tr>
              ))}
              {(!constituency.candidates || constituency.candidates.length === 0) && (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground font-mono">NO CANDIDATE DATA</td></tr>
              )}
            </Table>
          </Card>
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <h3 className="font-display text-primary text-lg mb-6 flex items-center gap-2">
              <Target className="w-5 h-5" /> CURRENT HOLDER
            </h3>
            {constituency.winningCandidate ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground font-mono">NAME</p>
                  <p className="text-xl font-display text-white">{constituency.winningCandidate}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-mono">PARTY</p>
                  <p className="text-lg text-white/80">{constituency.winningParty}</p>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <Button variant="primary" className="w-full">RUN SCENARIO SIMULATION</Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-muted-foreground font-mono border border-dashed border-white/10 rounded-xl">
                DATA UNAVAILABLE
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
