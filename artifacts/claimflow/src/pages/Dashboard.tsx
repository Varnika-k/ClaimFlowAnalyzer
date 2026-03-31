import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  useGetClaims,
  useGetClaimStats,
  useGetRecentActivity,
  ClaimStatus,
  ClaimDepartment,
  ClaimPriority,
} from "@workspace/api-client-react";
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import {
  Search, SlidersHorizontal, ChevronDown, ArrowUpRight,
  FileText, Clock, AlertCircle, Activity, BrainCircuit, X,
  AlertTriangle, Users, Zap, ChevronRight, UserCircle2, TrendingUp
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
import {
  Tooltip as UITooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { InsightPanel } from "@/components/dashboard/InsightPanel";

const mockVolumeData = [
  { name: 'Jan', Auto: 400, Health: 240, Property: 240 },
  { name: 'Feb', Auto: 300, Health: 139, Property: 221 },
  { name: 'Mar', Auto: 200, Health: 980, Property: 229 },
  { name: 'Apr', Auto: 278, Health: 390, Property: 200 },
  { name: 'May', Auto: 189, Health: 480, Property: 218 },
  { name: 'Jun', Auto: 239, Health: 380, Property: 250 },
];

const PRIORITY_ORDER: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

function priorityColor(priority: string) {
  if (priority === 'Critical') return 'text-destructive bg-destructive/10 border-destructive/20';
  if (priority === 'High') return 'text-orange-500 bg-orange-500/10 border-orange-500/20 dark:text-orange-400';
  if (priority === 'Medium') return 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20 dark:text-yellow-400';
  return 'text-muted-foreground bg-muted border-border';
}

function statusVariant(status: string): "default" | "destructive" | "secondary" | "outline" {
  if (status === 'Approved') return 'default';
  if (status === 'Denied') return 'destructive';
  if (status === 'Closed') return 'secondary';
  return 'outline';
}

export default function Dashboard() {
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [expandedAiRow, setExpandedAiRow] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deptFilter, setDeptFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("submittedAt");
  const [sortOrder, setSortOrder] = useState<string>("desc");

  const queryParams = {
    ...(statusFilter !== 'all' && { status: statusFilter }),
    ...(deptFilter !== 'all' && { department: deptFilter }),
    ...(priorityFilter !== 'all' && { priority: priorityFilter }),
    sortBy,
    sortOrder
  };

  const { data: stats, isLoading: statsLoading } = useGetClaimStats();
  // Fetch all claims (no filter) for derived panels
  const { data: allClaims } = useGetClaims();
  // Fetch filtered claims for the table
  const { data: claims, isLoading: claimsLoading } = useGetClaims(queryParams);
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();

  const resetFilters = () => {
    setStatusFilter("all");
    setDeptFilter("all");
    setPriorityFilter("all");
  };

  const hasActiveFilters = statusFilter !== 'all' || deptFilter !== 'all' || priorityFilter !== 'all';

  // Derived: top delayed / critical claims for "What Needs Attention"
  const attentionClaims = allClaims
    ? [...allClaims]
        .filter(c => c.daysOpen > 7 || c.priority === 'Critical' || c.priority === 'High')
        .sort((a, b) => {
          const pA = PRIORITY_ORDER[a.priority] ?? 9;
          const pB = PRIORITY_ORDER[b.priority] ?? 9;
          if (pA !== pB) return pA - pB;
          return b.daysOpen - a.daysOpen;
        })
        .slice(0, 3)
    : [];

  // Derived: delayed claims for operational alerts
  const delayedClaims = allClaims
    ? allClaims.filter(c => c.daysOpen > 14 && c.status !== 'Closed' && c.status !== 'Approved' && c.status !== 'Denied')
    : [];

  // Derived: team workload
  const teamLoad = allClaims
    ? Object.entries(
        allClaims.reduce<Record<string, number>>((acc, c) => {
          const person = c.assignedTo;
          acc[person] = (acc[person] ?? 0) + 1;
          return acc;
        }, {})
      ).sort((a, b) => b[1] - a[1])
    : [];

  const maxLoad = teamLoad.length > 0 ? teamLoad[0][1] : 1;

  const toggleSort = (col: string) => {
    if (sortBy === col) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background p-6 md:p-8">
      <div className="max-w-screen-2xl mx-auto space-y-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Command Center</h1>
            <p className="text-muted-foreground mt-1">AI-assisted triage and real-time operations overview.</p>
          </div>

          {/* ── KPI Cards ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <KpiCard
              title="Total Claims"
              value={stats?.totalClaims}
              icon={<FileText size={20} />}
              loading={statsLoading}
              tooltip="All claims across every status and department."
            />
            <KpiCard
              title="Pending Review"
              value={stats?.pendingClaims}
              icon={<Clock size={20} />}
              loading={statsLoading}
              trend="+12%"
              tooltip="Claims awaiting initial adjuster assignment."
            />
            <KpiCard
              title="Avg Processing"
              value={stats ? `${stats.avgProcessingDays}d` : undefined}
              icon={<Activity size={20} />}
              loading={statsLoading}
              trend="-2.4d"
              trendGood
              tooltip="Average calendar days from submission to resolution."
            />
            <KpiCard
              title="AI Accuracy"
              value={stats ? `${stats.aiAccuracy.toFixed(1)}%` : undefined}
              icon={<BrainCircuit size={20} className="text-primary" />}
              loading={statsLoading}
              highlight
              tooltip="Average AI confidence score across all processed claims."
            />
            <KpiCard
              title="Delayed Claims"
              value={stats?.delayedClaims}
              icon={<AlertCircle size={20} />}
              loading={statsLoading}
              alert={!!stats && stats.delayedClaims > 0}
              tooltip="Claims open for more than 14 days without resolution."
            />
          </div>
        </motion.div>

        {/* ── What Needs Attention ── */}
        {attentionClaims.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Zap size={16} className="text-orange-500" />
              <h2 className="font-display font-semibold text-foreground">What Needs Attention</h2>
              <Badge variant="secondary" className="text-xs bg-orange-500/10 text-orange-500 border-orange-500/20 dark:text-orange-400">
                {attentionClaims.length} urgent
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {attentionClaims.map((claim, i) => (
                <motion.button
                  key={claim.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.05 }}
                  onClick={() => setSelectedClaimId(claim.id)}
                  className="w-full text-left glass-card rounded-2xl p-5 hover:-translate-y-0.5 transition-all duration-200 border-l-4 border-l-orange-500/60 hover:border-l-orange-500 group"
                >
                  <div className="flex items-start justify-between mb-3 gap-2">
                    <span className="font-mono text-sm font-semibold text-foreground">{claim.claimNumber}</span>
                    <Badge variant="secondary" className={`text-xs shrink-0 ${priorityColor(claim.priority)}`}>
                      {claim.priority}
                    </Badge>
                  </div>
                  <p className="font-medium text-foreground text-sm mb-1">{claim.claimantName}</p>
                  <p className="text-xs text-muted-foreground mb-3">{claim.department} • {claim.type}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock size={12} />
                      <span className={claim.daysOpen > 14 ? 'text-destructive font-semibold' : ''}>
                        {claim.daysOpen}d open
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                      <UserCircle2 size={12} />
                      <span>{claim.assignedTo}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 truncate">
                    AI: {claim.aiRecommendation}
                  </p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Charts + Activity + Team Load ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart */}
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
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockVolumeData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAuto" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }} itemStyle={{ color: 'hsl(var(--foreground))' }} />
                  <Area type="monotone" dataKey="Auto" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorAuto)" />
                  <Area type="monotone" dataKey="Health" stroke="hsl(var(--muted-foreground))" strokeWidth={2} fillOpacity={0.1} fill="hsl(var(--muted-foreground))" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Activity + Team load stacked */}
          <div className="flex flex-col gap-6">
            {/* Live Activity */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass-card rounded-2xl overflow-hidden flex flex-col flex-1"
            >
              <div className="px-5 py-4 border-b border-border/50 bg-muted/20">
                <h3 className="font-display font-semibold">Live Activity</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[200px]">
                {activityLoading
                  ? Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)
                  : activity?.slice(0, 6).map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 ring-1 ring-primary/20 mt-0.5">
                        <Activity size={12} />
                      </div>
                      <div>
                        <p className="text-xs text-foreground leading-snug">
                          <span className="font-semibold">{item.actor}</span> — {item.action}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(item.timestamp), 'MMM dd, HH:mm')}</p>
                      </div>
                    </div>
                  ))
                }
              </div>
            </motion.div>

            {/* Team Load */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card rounded-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-border/50 bg-muted/20 flex items-center gap-2">
                <Users size={14} className="text-muted-foreground" />
                <h3 className="font-display font-semibold text-sm">Team Workload</h3>
              </div>
              <div className="p-5 space-y-3">
                {teamLoad.slice(0, 5).map(([person, count]) => {
                  const pct = Math.round((count / maxLoad) * 100);
                  const overloaded = count >= 4;
                  return (
                    <div key={person}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <UserCircle2 size={13} className="text-muted-foreground" />
                          <span className="text-xs font-medium text-foreground">{person}</span>
                          {overloaded && (
                            <Badge variant="secondary" className="text-xs px-1.5 py-0 bg-destructive/10 text-destructive border-destructive/20 h-4">
                              High load
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{count} claims</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${overloaded ? 'bg-destructive' : 'bg-primary'}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: 0.3 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* ── Operational Alerts ── */}
        {delayedClaims.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="glass-card rounded-2xl border border-destructive/20 overflow-hidden"
          >
            <div className="flex items-center gap-3 px-6 py-4 border-b border-border/50 bg-destructive/5">
              <AlertTriangle size={16} className="text-destructive shrink-0" />
              <h2 className="font-display font-semibold text-foreground">Operational Alerts — AI Bottleneck Insights</h2>
              <Badge variant="secondary" className="ml-auto text-xs bg-destructive/10 text-destructive border-destructive/20">
                {delayedClaims.length} delayed
              </Badge>
            </div>
            <div className="divide-y divide-border/50">
              {delayedClaims.map((claim) => {
                const currentStep = claim.trackingSteps?.find(s => s.status === 'current') ?? claim.trackingSteps?.[1];
                const isHighLoad = teamLoad.find(([p]) => p === claim.assignedTo)?.[1] ?? 0;
                return (
                  <div key={claim.id} className="flex flex-col md:flex-row md:items-center gap-4 px-6 py-4 hover:bg-muted/20 transition-colors group">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-semibold text-foreground">{claim.claimNumber}</span>
                        <Badge variant="secondary" className={`text-xs ${priorityColor(claim.priority)}`}>{claim.priority}</Badge>
                        <span className="text-xs text-destructive font-semibold">{claim.daysOpen}d overdue</span>
                      </div>
                      <p className="text-sm text-foreground font-medium mb-0.5">{claim.claimantName} — {claim.department}</p>
                      {currentStep && (
                        <p className="text-xs text-muted-foreground">
                          Stuck at: <span className="font-semibold text-foreground">{currentStep.label}</span>
                          {claim.daysOpen > 20 && <span className="ml-2 text-destructive">⚠ Critical delay</span>}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">
                        <UserCircle2 size={12} />
                        <span>{claim.assignedTo}</span>
                        {isHighLoad >= 4 && <span className="text-destructive font-medium ml-1">· High load</span>}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">
                        <TrendingUp size={12} />
                        <span>Reassign recommended</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs opacity-70 group-hover:opacity-100"
                        onClick={() => setSelectedClaimId(claim.id)}
                      >
                        Review <ChevronRight size={12} className="ml-1" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Bottleneck Visualization ── */}
        <BottleneckPanel />

        {/* ── Claims Table ── */}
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

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 flex-wrap">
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
                  <X size={14} className="mr-1" /> Reset Filters
                </Button>
              )}
            </div>
          </div>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 px-4 py-2 border-b border-border/50 bg-muted/10 flex-wrap">
              <span className="text-xs text-muted-foreground">Filters:</span>
              {statusFilter !== 'all' && (
                <button onClick={() => setStatusFilter('all')} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5 hover:bg-primary/20 transition-colors">
                  Status: {statusFilter} <X size={10} />
                </button>
              )}
              {deptFilter !== 'all' && (
                <button onClick={() => setDeptFilter('all')} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5 hover:bg-primary/20 transition-colors">
                  Dept: {deptFilter} <X size={10} />
                </button>
              )}
              {priorityFilter !== 'all' && (
                <button onClick={() => setPriorityFilter('all')} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5 hover:bg-primary/20 transition-colors">
                  Priority: {priorityFilter} <X size={10} />
                </button>
              )}
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-b border-border/50 sticky top-0 backdrop-blur-md z-10">
                <tr>
                  <th className="px-5 py-4 font-medium">Claim ID</th>
                  <th className="px-5 py-4 font-medium">Claimant</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Priority</th>
                  <th className="px-5 py-4 font-medium">Assigned To</th>
                  <th className="px-5 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort('amount')}>
                    <div className="flex items-center gap-1">
                      Amount {sortBy === 'amount' && <ChevronDown size={13} className="text-primary" style={{ transform: sortOrder === 'asc' ? 'rotate(180deg)' : 'none' }} />}
                    </div>
                  </th>
                  <th className="px-5 py-4 font-medium cursor-pointer hover:text-foreground transition-colors" onClick={() => toggleSort('daysOpen')}>
                    <div className="flex items-center gap-1">
                      Age {sortBy === 'daysOpen' && <ChevronDown size={13} className="text-primary" style={{ transform: sortOrder === 'asc' ? 'rotate(180deg)' : 'none' }} />}
                    </div>
                  </th>
                  <th className="px-5 py-4 font-medium">AI Insight</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {claimsLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i}><td colSpan={9} className="p-4"><Skeleton className="h-12 w-full" /></td></tr>
                  ))
                ) : claims?.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">
                      No claims found matching current filters.
                    </td>
                  </tr>
                ) : claims?.flatMap((claim) => {
                  const rows = [];
                  rows.push(
                  <tr
                    key={`${claim.id}-main`}
                    className="hover:bg-muted/30 transition-colors group cursor-pointer"
                    onClick={() => setSelectedClaimId(claim.id)}
                  >
                    <td className="px-5 py-4 font-mono font-medium text-foreground whitespace-nowrap">{claim.claimNumber}</td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-foreground">{claim.claimantName}</div>
                      <div className="text-xs text-muted-foreground">{claim.department} • {claim.type}</div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusVariant(claim.status)} className="font-medium whitespace-nowrap">
                        {claim.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="secondary" className={`text-xs ${priorityColor(claim.priority)}`}>
                        {claim.priority}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <UserCircle2 size={14} className="shrink-0" />
                        <span className="whitespace-nowrap">{claim.assignedTo}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-foreground whitespace-nowrap">${claim.amount.toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <span className={`font-medium ${claim.daysOpen > 14 ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {claim.daysOpen}d
                      </span>
                    </td>
                    <td className="px-5 py-4 max-w-[220px]">
                      <div className="flex items-start gap-1.5">
                        <div>
                          <p className="truncate text-xs text-muted-foreground group-hover:text-foreground transition-colors max-w-[160px]">
                            {claim.aiRecommendation}
                          </p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedAiRow(prev => prev === claim.id ? null : claim.id);
                            }}
                            className="text-xs text-primary hover:underline mt-0.5"
                          >
                            {expandedAiRow === claim.id ? 'Collapse' : 'Read More'}
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => { e.stopPropagation(); setSelectedClaimId(claim.id); }}
                      >
                        Review <ArrowUpRight size={14} className="ml-1" />
                      </Button>
                    </td>
                  </tr>
                  );
                  if (expandedAiRow === claim.id) {
                    rows.push(
                      <tr key={`${claim.id}-expanded`} className="bg-primary/5">
                        <td colSpan={9} className="px-5 py-3">
                          <div className="bg-card/60 rounded-xl p-4 border border-primary/10">
                            <div className="flex items-center gap-2 mb-2">
                              <BrainCircuit size={14} className="text-primary" />
                              <span className="text-xs font-semibold text-primary uppercase tracking-wider">AI Full Analysis</span>
                              <span className="text-xs text-muted-foreground ml-auto">Confidence: {claim.aiConfidence}%</span>
                            </div>
                            <p className="text-sm text-foreground leading-relaxed">{claim.aiSummary}</p>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                  return rows;
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      <InsightPanel claimId={selectedClaimId} onClose={() => setSelectedClaimId(null)} />
    </div>
  );
}

type BottleneckRow = {
  department: string;
  total: number;
  avgDays: number;
  maxDays: number;
  pending: number;
  escalated: number;
  slaTarget: number;
  slaUsedPct: number;
  status: string;
};

function BottleneckPanel() {
  const { data, isLoading } = useQuery<BottleneckRow[]>({
    queryKey: ['/api/claims/bottleneck'],
  });

  const DEPT_COLORS: Record<string, string> = {
    Auto: "bg-blue-500",
    Health: "bg-emerald-500",
    Property: "bg-amber-500",
    Life: "bg-violet-500",
    Liability: "bg-rose-500",
  };

  const DEPT_SLA_COLORS: Record<string, string> = {
    on_track: "bg-emerald-500",
    "on-track": "bg-emerald-500",
    "at-risk": "bg-orange-500",
    breached: "bg-destructive",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.27 }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border/50 bg-muted/20">
        <TrendingUp size={16} className="text-muted-foreground" />
        <h2 className="font-display font-semibold text-foreground">Department SLA & Bottleneck Analysis</h2>
        <span className="ml-auto text-xs text-muted-foreground">Avg days vs. SLA target</span>
      </div>
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
          </div>
        ) : (
          <div className="space-y-4">
            {data?.map((row) => {
              const barColor = DEPT_SLA_COLORS[row.status] ?? "bg-emerald-500";
              const pct = row.slaUsedPct;
              return (
                <div key={row.department} className="grid grid-cols-[120px_1fr_auto] gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${DEPT_COLORS[row.department] ?? "bg-muted"}`} />
                    <span className="text-sm font-medium text-foreground">{row.department}</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="relative h-6 bg-muted rounded-lg overflow-hidden">
                      <motion.div
                        className={`h-full rounded-lg ${barColor} opacity-80`}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
                      />
                      {/* SLA target marker */}
                      <div className="absolute top-0 right-0 h-full w-px bg-border/80" />
                      <div className="absolute inset-0 flex items-center px-2">
                        <span className="text-xs font-mono font-semibold text-white drop-shadow-sm">
                          {row.avgDays}d avg
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>0d</span>
                      <span>SLA target: {row.slaTarget}d</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 min-w-[80px]">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        row.status === "breached" ? "border-destructive/40 text-destructive bg-destructive/10" :
                        row.status === "at-risk"  ? "border-orange-400/40 text-orange-500 bg-orange-500/10" :
                        "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
                      }`}
                    >
                      {row.status === "on-track" ? "On track" : row.status === "at-risk" ? "At risk" : "Breached"}
                    </Badge>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{row.total} claims · {row.pending} pending</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function KpiCard({ title, value, icon, trend, trendGood, loading, highlight, alert, tooltip }: {
  title: string; value?: string | number; icon: React.ReactNode;
  trend?: string; trendGood?: boolean; loading?: boolean; highlight?: boolean; alert?: boolean; tooltip?: string;
}) {
  return (
    <UITooltip>
      <TooltipTrigger asChild>
        <div className={`
          relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 cursor-default
          ${highlight ? 'bg-primary text-primary-foreground border-primary' : 'glass-card hover:-translate-y-0.5'}
          ${alert ? 'border-destructive/50' : ''}
        `}>
          {alert && <div className="absolute top-0 right-0 w-16 h-16 bg-destructive/10 blur-xl rounded-full -mr-8 -mt-8" />}

          <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-lg ${highlight ? 'bg-primary-foreground/20' : 'bg-muted text-muted-foreground'}`}>
              {icon}
            </div>
            {trend && (
              <Badge variant="secondary" className={`text-xs ${trendGood ? 'text-green-500 bg-green-500/10 border-green-500/20' : 'text-muted-foreground'}`}>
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
      </TooltipTrigger>
      {tooltip && (
        <TooltipContent side="bottom" className="max-w-xs text-xs">
          {tooltip}
        </TooltipContent>
      )}
    </UITooltip>
  );
}
