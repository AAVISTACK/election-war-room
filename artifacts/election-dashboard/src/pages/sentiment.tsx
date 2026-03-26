import { useGetSentimentAnalysis } from "@workspace/api-client-react";
import { Card, LoadingScreen, ErrorScreen, Badge } from "@/components/ui";
import { MessageSquare, ThumbsUp, ThumbsDown, Minus } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { format } from "date-fns";

export default function Sentiment() {
  const { data, isLoading, error } = useGetSentimentAnalysis({ days: 30 });

  if (isLoading) return <LoadingScreen />;
  if (error || !data) return <ErrorScreen error={error?.message} />;

  // Format dates for the chart
  const chartData = data.data.map(d => ({
    ...d,
    dateFormatted: format(new Date(d.date), 'MMM dd')
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-display text-white text-glow-primary">Sentiment Net</h2>
        <p className="text-muted-foreground font-mono tracking-[0.2em] mt-1">PUBLIC PERCEPTION TRACKING // 30 DAY WINDOW</p>
      </div>

      {/* Top Level KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SentimentStat title="POSITIVE SIGNAL" value={data.overallSentiment.positive} icon={ThumbsUp} color="emerald" />
        <SentimentStat title="NEGATIVE SIGNAL" value={data.overallSentiment.negative} icon={ThumbsDown} color="rose" />
        <SentimentStat title="NEUTRAL SIGNAL" value={data.overallSentiment.neutral} icon={Minus} color="blue" />
      </div>

      <Card className="h-[450px] flex flex-col p-6">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h3 className="font-display text-xl text-white">Sentiment Trajectory</h3>
            <p className="text-sm text-muted-foreground">Signal variation over time</p>
          </div>
          <Badge variant="info" className="animate-pulse flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" /> LISTENING
          </Badge>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorNeg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorNeu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="dateFormatted" stroke="rgba(255,255,255,0.4)" fontFamily="Oswald" tickLine={false} axisLine={false} />
              <YAxis stroke="rgba(255,255,255,0.4)" tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(10, 15, 30, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                itemStyle={{ fontFamily: 'Oswald' }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontFamily: 'Barlow' }} />
              <Area type="monotone" dataKey="positive" name="Positive" stroke="#10b981" fillOpacity={1} fill="url(#colorPos)" strokeWidth={2} />
              <Area type="monotone" dataKey="negative" name="Negative" stroke="#f43f5e" fillOpacity={1} fill="url(#colorNeg)" strokeWidth={2} />
              <Area type="monotone" dataKey="neutral" name="Neutral" stroke="#3b82f6" fillOpacity={1} fill="url(#colorNeu)" strokeWidth={1} strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ListCard title="Surging Zones" type="positive" data={data.topPositiveConstituencies} />
        <ListCard title="Critical Friction Zones" type="negative" data={data.topNegativeConstituencies} />
      </div>
    </div>
  );
}

function SentimentStat({ title, value, icon: Icon, color }: any) {
  const bgColors: Record<string, string> = { emerald: 'bg-emerald-500/10', rose: 'bg-rose-500/10', blue: 'bg-blue-500/10' };
  const textColors: Record<string, string> = { emerald: 'text-emerald-400', rose: 'text-rose-400', blue: 'text-blue-400' };
  const borderColors: Record<string, string> = { emerald: 'border-emerald-500/30', rose: 'border-rose-500/30', blue: 'border-blue-500/30' };

  return (
    <Card className={`p-6 border ${borderColors[color]}`}>
      <div className="flex items-start justify-between">
        <div className={`p-3 rounded-xl ${bgColors[color]} ${borderColors[color]} border`}>
          <Icon className={`w-6 h-6 ${textColors[color]}`} />
        </div>
        <span className={`text-4xl font-display ${textColors[color]} text-shadow-glow`}>{value}%</span>
      </div>
      <p className="mt-4 text-sm font-mono text-muted-foreground">{title}</p>
    </Card>
  );
}

function ListCard({ title, type, data }: { title: string, type: 'positive'|'negative', data: any[] }) {
  const isPos = type === 'positive';
  const colorText = isPos ? 'text-emerald-400' : 'text-rose-400';
  const colorBg = isPos ? 'bg-emerald-500' : 'bg-rose-500';

  return (
    <Card>
      <h3 className={`font-display text-xl mb-4 flex items-center gap-2 ${colorText}`}>
        {isPos ? <ThumbsUp className="w-5 h-5"/> : <ThumbsDown className="w-5 h-5"/>} {title}
      </h3>
      <div className="space-y-4">
        {data.map((item, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/20 transition-colors">
            <span className="font-display text-white tracking-wide">{item.name}</span>
            <div className="flex items-center gap-3">
              <div className="w-16 h-1.5 bg-black/50 rounded-full overflow-hidden">
                <div className={`h-full ${colorBg}`} style={{ width: `${item.score}%` }} />
              </div>
              <span className={`font-mono text-sm ${colorText}`}>{item.score.toFixed(1)}</span>
            </div>
          </div>
        ))}
        {data.length === 0 && (
          <div className="text-center py-4 text-muted-foreground font-mono text-sm border border-dashed border-white/10 rounded-lg">
            NO DATA DETECTED
          </div>
        )}
      </div>
    </Card>
  );
}
