import { useState } from "react";
import { motion } from "framer-motion";
import { 
  useGetClaims, 
  useGetClaimStats, 
  useGetRecentActivity,
  ClaimStatus,
  ClaimDepartment,
  ClaimPriority
} from "@workspace/api-client-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
import { 
  Search, Filter, SlidersHorizontal, ChevronDown, ArrowUpRight, 
  FileText, Clock, AlertCircle, Activity, BrainCircuit, X
} from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { InsightPanel } from "@/components/dashboard/InsightPanel";

// Mock data for charts since API doesn't provide time-series
const mockVolumeData = [
  { name: 'Jan', Auto: 400, Health: 240, Property: 240 },
  { name: 'Feb', Auto: 300, Health: 139, Property: 221 },
  { name: 'Mar', Auto: 200, Health: 980, Property: 229 },
  { name: 'Apr', Auto: 278, Health: 390, Property: 200 },
  { name: 'May', Auto: 189, Health: 480, Property: 218 },
  { name: 'Jun', Auto: 239, Health: 380, Property: 250 },
];

export default function Dashboard() {
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("submittedAt");
  const [sortOrder, setSortOrder] = useState<string>("desc");

  // Query Params
  const queryParams = {
    ...(statusFilter !== 'all' && { status: statusFilter }),
    ...(deptFilter !== 'all' && { department: deptFilter }),
    ...(priorityFilter !== 'all' && { priority: priorityFilter }),
    sortBy,
    sortOrder
  };

  const { data: stats, isLoading: statsLoading } = useGetClaimStats();
  const { data: claims, isLoading: claimsLoading } = useGetClaims(queryParams);
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();

  const resetFilters = () => {
    setStatusFilter("all");
    setDeptFilter("all");
    setPriorityFilter("all");
  };

  const hasActiveFilters = statusFilter !== 'all' || deptFilter !== 'all' || priorityFilter !== 'all';

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background p-6 md:p-8">
      <div className="max-w-screen-2xl mx-auto space-y-8">
        
        {/* Header & KPIs */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Command Center</h1>
            <p className="text-muted-foreground mt-1">AI-assisted triage and real-time operations overview.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <KpiCard 
              title="Total Claims" 
              value={stats?.totalClaims} 
              icon={<FileText size={20} />} 
              loading={statsLoading} 
            />
            <KpiCard 
              title="Pending Review" 
              value={stats?.pendingClaims} 
              icon={<Clock size={20} />} 
              loading={statsLoading} 
              trend="+12%"
            />
            <KpiCard 
              title="Avg Processing" 
              value={stats ? `${stats.avgProcessingDays}d` : undefined} 
              icon={<Activity size={20} />} 
              loading={statsLoading} 
              trend="-2.4d"
              trendGood={true}
            />
            <KpiCard 
              title="AI Accuracy" 
              value={stats ? `${stats.aiAccuracy.toFixed(1)}%` : undefined} 
              icon={<BrainCircuit size={20} className="text-primary" />} 
              loading={statsLoading} 
              highlight
            />
            <KpiCard 
              title="Delayed Claims" 
              value={stats?.delayedClaims} 
              icon={<AlertCircle size={20} />} 
              loading={statsLoading} 
              alert={!!stats && stats.delayedClaims > 0}
            />
          </div>
        </motion.div>

        {/* Charts & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 glass-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-semibold text-lg">Claim Volume Trends</h3>
              <Select defaultValue="6m">
                <SelectTrigger className="w-[120px] h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="6m">Last 6 Months</SelectItem>
                  <SelectItem value="1y">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockVolumeData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAuto" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'hsl(var(--muted-foreground))'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'hsl(var(--muted-foreground))'}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area type="monotone" dataKey="Auto" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorAuto)" />
                  <Area type="monotone" dataKey="Health" stroke="hsl(var(--muted-foreground))" strokeWidth={2} fillOpacity={0.1} fill="hsl(var(--muted-foreground))" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card rounded-2xl p-0 flex flex-col overflow-hidden"
          >
            <div className="p-6 border-b border-border/50 bg-muted/20">
              <h3 className="font-display font-semibold text-lg">Live Activity</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[250px]">
              {activityLoading ? (
                Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)
              ) : activity?.map((item) => (
                <div key={item.id} className="flex gap-4 relative group">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 ring-1 ring-primary/20">
                    <Activity size={14} />
                  </div>
                  <div>
                    <p className="text-sm text-foreground">
                      <span className="font-semibold">{item.actor}</span> {item.action} <span className="font-mono text-muted-foreground text-xs">{item.claimNumber}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(item.timestamp), 'MMM dd, HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Claims Table Section */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl overflow-hidden flex flex-col"
        >
          {/* Toolbar */}
          <div className="p-4 border-b border-border/50 bg-muted/20 flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <Input placeholder="Search claims..." className="pl-9 bg-background" />
              </div>
              <Button variant="outline" size="icon" className="shrink-0 bg-background">
                <SlidersHorizontal size={16} />
              </Button>
            </div>
            
            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {Object.values(ClaimStatus).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Depts</SelectItem>
                  {Object.values(ClaimDepartment).map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  {Object.values(ClaimPriority).map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground hover:text-foreground shrink-0">
                  <X size={14} className="mr-1" /> Clear
                </Button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border/50 sticky top-0 backdrop-blur-md z-10">
                <tr>
                  <th className="px-6 py-4 font-medium">Claim ID</th>
                  <th className="px-6 py-4 font-medium">Claimant</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Priority</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium cursor-pointer hover:text-foreground transition-colors group" onClick={() => setSortBy('daysOpen')}>
                    <div className="flex items-center">
                      Age {sortBy === 'daysOpen' && <ChevronDown size={14} className="ml-1 text-primary" />}
                    </div>
                  </th>
                  <th className="px-6 py-4 font-medium">AI Triage</th>
                  <th className="px-6 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {claimsLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i}><td colSpan={8} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                  ))
                ) : claims?.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                      No claims found matching criteria.
                    </td>
                  </tr>
                ) : claims?.map((claim) => (
                  <tr 
                    key={claim.id} 
                    className="hover:bg-muted/30 transition-colors group cursor-pointer"
                    onClick={() => setSelectedClaimId(claim.id)}
                  >
                    <td className="px-6 py-4 font-mono font-medium text-foreground">{claim.claimNumber}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-foreground">{claim.claimantName}</div>
                      <div className="text-xs text-muted-foreground">{claim.department} • {claim.type}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={claim.status === 'Approved' ? 'default' : claim.status === 'Denied' ? 'destructive' : claim.status === 'Closed' ? 'secondary' : 'outline'} className="font-medium">
                        {claim.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary" className={`
                        ${claim.priority === 'Critical' ? 'bg-destructive/10 text-destructive border-destructive/20' : ''}
                        ${claim.priority === 'High' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20 dark:text-orange-400' : ''}
                      `}>
                        {claim.priority}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-mono text-foreground">${claim.amount.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`${claim.daysOpen > 14 ? 'text-destructive font-semibold' : 'text-muted-foreground'}`}>
                        {claim.daysOpen}d
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-[200px]">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-muted-foreground group-hover:text-foreground transition-colors">
                          {claim.aiRecommendation}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        Review <ArrowUpRight size={14} className="ml-1" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      <InsightPanel claimId={selectedClaimId} onClose={() => setSelectedClaimId(null)} />
    </div>
  );
}

function KpiCard({ title, value, icon, trend, trendGood, loading, highlight, alert }: any) {
  return (
    <div className={`
      relative overflow-hidden p-5 rounded-2xl border transition-all duration-300
      ${highlight ? 'bg-primary text-primary-foreground border-primary' : 'glass-card hover:-translate-y-0.5'}
      ${alert ? 'border-destructive/50 shadow-destructive/10' : ''}
    `}>
      {alert && <div className="absolute top-0 right-0 w-16 h-16 bg-destructive/10 blur-xl rounded-full -mr-8 -mt-8" />}
      
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2 rounded-lg ${highlight ? 'bg-primary-foreground/20' : 'bg-muted text-muted-foreground'}`}>
          {icon}
        </div>
        {trend && (
          <Badge variant="secondary" className={`text-xs ${trendGood ? 'text-green-500 bg-green-500/10' : 'text-muted-foreground'}`}>
            {trend}
          </Badge>
        )}
      </div>
      
      <div>
        <p className={`text-sm font-medium mb-1 ${highlight ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
          {title}
        </p>
        {loading ? (
          <Skeleton className={`h-8 w-24 ${highlight ? 'bg-primary-foreground/20' : ''}`} />
        ) : (
          <h4 className={`text-3xl font-display font-bold tracking-tight ${highlight ? 'text-primary-foreground' : 'text-foreground'}`}>
            {value !== undefined ? value : '--'}
          </h4>
        )}
      </div>
    </div>
  );
}
