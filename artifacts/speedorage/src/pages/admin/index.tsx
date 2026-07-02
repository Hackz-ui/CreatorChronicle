import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useGetStats, useGetStreamStatus, useListUpdates, useListCommunityMessages,
  useListDreams, useListTimelineEvents, useListStoryChapters, useListAchievements,
  useListVideos, useListBlogPosts, useListGalleryItems,
  useUpdateStreamStatus, useCreateUpdate, useUpdateUpdate, useDeleteUpdate,
  useCreateDream, useUpdateDream, useDeleteDream,
  useCreateTimelineEvent, useUpdateTimelineEvent, useDeleteTimelineEvent,
  useCreateStoryChapter, useUpdateStoryChapter, useDeleteStoryChapter,
  useCreateAchievement, useUpdateAchievement, useDeleteAchievement,
  useCreateVideo, useUpdateVideo, useDeleteVideo,
  useCreateBlogPost, useUpdateBlogPost, useDeleteBlogPost,
  useDeleteCommunityMessage,
  useUpdateStats,
} from "@workspace/api-client-react";
import {
  LayoutDashboard, Radio, MessageSquare, Settings, Activity, Users,
  FileText, Star, Clock, BookOpen, Video, Image, Globe, Link2,
  PlusCircle, Pencil, Trash2, Check, X, ChevronRight, Eye,
  Youtube, Instagram, Twitch, Facebook, Twitter, Mail, BarChart3,
} from "lucide-react";
import { SiTiktok, SiKick, SiDiscord } from "react-icons/si";

type Tab = "dashboard" | "updates" | "dreams" | "timeline" | "story" | "achievements" | "videos" | "blog" | "gallery" | "community" | "stream" | "social" | "profile" | "stats";

const NAV_ITEMS: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: "updates", label: "Updates / Posts", icon: <FileText className="w-4 h-4" /> },
  { id: "dreams", label: "Dream Tracker", icon: <Star className="w-4 h-4" /> },
  { id: "timeline", label: "Timeline", icon: <Clock className="w-4 h-4" /> },
  { id: "story", label: "My Story", icon: <BookOpen className="w-4 h-4" /> },
  { id: "achievements", label: "Achievements", icon: <Star className="w-4 h-4" /> },
  { id: "videos", label: "Videos", icon: <Video className="w-4 h-4" /> },
  { id: "blog", label: "Blog", icon: <FileText className="w-4 h-4" /> },
  { id: "community", label: "Community", icon: <Users className="w-4 h-4" /> },
  { id: "stream", label: "Stream Status", icon: <Radio className="w-4 h-4" /> },
  { id: "social", label: "Social Links", icon: <Link2 className="w-4 h-4" /> },
  { id: "profile", label: "Profile & Home", icon: <Globe className="w-4 h-4" /> },
  { id: "stats", label: "Statistics", icon: <BarChart3 className="w-4 h-4" /> },
];

function useSocialLinks() {
  return useQuery({ queryKey: ["social-links"], queryFn: async () => { const r = await fetch("/api/social-links"); return r.json() as Promise<Array<{ platform: string; url: string; handle: string }>>; } });
}
function useSiteSettings() {
  return useQuery({ queryKey: ["site-settings"], queryFn: async () => { const r = await fetch("/api/site-settings"); return r.json() as Promise<Record<string, string>>; } });
}
function useUpdateSocialLink() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async ({ platform, url, handle }: { platform: string; url: string; handle?: string }) => { const r = await fetch(`/api/social-links/${platform}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, handle }) }); return r.json(); }, onSuccess: () => qc.invalidateQueries({ queryKey: ["social-links"] }) });
}
function useUpdateSiteSettings() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (data: Record<string, string>) => { const r = await fetch("/api/site-settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); return r.json(); }, onSuccess: () => qc.invalidateQueries({ queryKey: ["site-settings"] }) });
}
function useApproveCommunityMessage() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: async (id: number) => { const r = await fetch(`/api/community/messages/${id}/approve`, { method: "PUT" }); return r.json(); }, onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/community/messages"] }) });
}

// ── Shared small components ──────────────────────────────────────────────────

function SectionHeader({ title, desc, onAdd }: { title: string; desc?: string; onAdd?: () => void }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {desc && <p className="text-sm text-muted-foreground mt-1">{desc}</p>}
      </div>
      {onAdd && (
        <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={onAdd}>
          <PlusCircle className="w-4 h-4 mr-2" /> New
        </Button>
      )}
    </div>
  );
}

function DeleteBtn({ onDelete }: { onDelete: () => void }) {
  const [confirm, setConfirm] = useState(false);
  if (confirm) return (
    <div className="flex gap-1">
      <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={onDelete}>Delete</Button>
      <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setConfirm(false)}>Cancel</Button>
    </div>
  );
  return <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => setConfirm(true)}><Trash2 className="w-3 h-3" /></Button>;
}

// ── Tab Panels ───────────────────────────────────────────────────────────────

function DashboardTab() {
  const { data: stats } = useGetStats();
  const { data: streamStatus } = useGetStreamStatus();
  const { data: messages } = useListCommunityMessages();
  const { data: updates } = useListUpdates({ limit: 5 });
  const unapproved = messages?.filter(m => !m.approved) || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Stream", value: streamStatus?.isLive ? "🔴 LIVE" : "⚫ OFFLINE", sub: streamStatus?.platform || "" },
          { label: "YouTube Subs", value: (stats?.youtubeSubscribers || 0).toLocaleString(), sub: "subscribers" },
          { label: "TikTok", value: (stats?.tiktokFollowers || 0).toLocaleString(), sub: "followers" },
          { label: "Pending Msgs", value: unapproved.length, sub: "awaiting approval" },
        ].map(({ label, value, sub }) => (
          <Card key={label} className="bg-card">
            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground font-medium">{label}</CardTitle></CardHeader>
            <CardContent><div className="text-2xl font-bold">{value}</div><p className="text-xs text-muted-foreground mt-1">{sub}</p></CardContent>
          </Card>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-card">
          <CardHeader><CardTitle className="text-base">Recent Posts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {updates?.map(u => (
              <div key={u.id} className="flex justify-between items-center border-b border-border pb-2 last:border-0">
                <div><p className="text-sm font-medium">{u.title}</p><p className="text-xs text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</p></div>
                <Badge variant="outline">{u.category}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardHeader><CardTitle className="text-base">Goal Progress</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {stats?.currentGoalTitle && (
              <div className="space-y-2">
                <p className="text-sm font-medium">{stats.currentGoalTitle}</p>
                <Progress value={((stats.currentGoalCurrent || 0) / (stats.currentGoalTarget || 1)) * 100} className="h-3" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{stats.currentGoalCurrent?.toLocaleString()}</span>
                  <span>{Math.round(((stats.currentGoalCurrent || 0) / (stats.currentGoalTarget || 1)) * 100)}% of {stats.currentGoalTarget?.toLocaleString()}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function UpdatesTab() {
  const qc = useQueryClient();
  const { data: updates, isLoading } = useListUpdates({ limit: 50 });
  const createUpdate = useCreateUpdate();
  const updateUpdate = useUpdateUpdate();
  const deleteUpdate = useDeleteUpdate();
  const [editing, setEditing] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Milestone", pinned: false, featured: false });

  function resetForm() { setForm({ title: "", description: "", category: "Milestone", pinned: false, featured: false }); setShowNew(false); setEditing(null); }

  function startEdit(u: typeof updates extends Array<infer T> ? T : never) {
    setEditing(u.id);
    setForm({ title: u.title, description: u.description, category: u.category || "Milestone", pinned: u.pinned || false, featured: u.featured || false });
    setShowNew(false);
  }

  function save() {
    if (editing !== null) {
      updateUpdate.mutate({ id: editing, ...form }, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    } else {
      createUpdate.mutate(form, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Updates & Posts" desc="Manage the public updates feed" onAdd={() => { setShowNew(true); setEditing(null); setForm({ title: "", description: "", category: "Milestone", pinned: false, featured: false }); }} />

      {(showNew || editing !== null) && (
        <Card className="bg-card border-primary/50">
          <CardContent className="p-6 space-y-4">
            <h3 className="font-bold">{editing !== null ? "Edit Post" : "New Post"}</h3>
            <div className="grid gap-3">
              <div className="space-y-1"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Post title" /></div>
              <div className="space-y-1"><Label>Content</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} placeholder="What's happening on the journey?" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{["Milestone", "Stream", "Content", "Personal", "Achievement", "Goal", "Announcement"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="flex gap-4 items-end pb-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={form.pinned} onChange={e => setForm(f => ({ ...f, pinned: e.target.checked }))} /> Pinned</label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} /> Featured</label>
                </div>
              </div>
            </div>
            <div className="flex gap-2"><Button size="sm" className="bg-primary text-primary-foreground" onClick={save}>Save</Button><Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button></div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {isLoading && <p className="text-muted-foreground text-sm">Loading...</p>}
        {updates?.map(u => (
          <Card key={u.id} className="bg-card hover:border-primary/30 transition-colors">
            <CardContent className="p-4 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="font-medium">{u.title}</p>
                  <Badge variant="outline" className="text-xs">{u.category}</Badge>
                  {u.pinned && <Badge className="text-xs bg-primary/20 text-primary border-primary/40">Pinned</Badge>}
                  {u.featured && <Badge className="text-xs bg-blue-500/20 text-blue-400 border-blue-500/40">Featured</Badge>}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{u.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{new Date(u.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(u)}><Pencil className="w-3 h-3" /></Button>
                <DeleteBtn onDelete={() => deleteUpdate.mutate({ id: u.id }, { onSuccess: () => qc.invalidateQueries() })} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

const DREAM_CATEGORIES = ["General","Streaming","YouTube","Social Media","Collaboration","Travel","Career","Personal","Legendary"];
const CATEGORY_EMOJIS: Record<string,string> = { General:"🌟",Streaming:"🎮",YouTube:"📺","Social Media":"📱",Collaboration:"🤝",Travel:"🌍",Career:"💻",Personal:"❤️",Legendary:"🏆" };

function DreamsTab() {
  const qc = useQueryClient();
  const { data: dreams = [] } = useListDreams({});
  const createDream = useCreateDream();
  const updateDream = useUpdateDream();
  const deleteDream = useDeleteDream();
  const [editing, setEditing] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [filterCat, setFilterCat] = useState("All");
  const [form, setForm] = useState({ title: "", description: "", category: "General", progress: 0, status: "active", priority: 5, difficulty: "Medium", reward: "", notes: "", milestoneBadge: "" });

  function resetForm() { setForm({ title: "", description: "", category: "General", progress: 0, status: "active", priority: 5, difficulty: "Medium", reward: "", notes: "", milestoneBadge: "" }); setShowNew(false); setEditing(null); }

  function startEdit(d: any) {
    setEditing(d.id);
    setForm({ title: d.title, description: d.description || "", category: d.category || "General", progress: d.progress || 0, status: d.status || "active", priority: d.priority || 5, difficulty: d.difficulty || "Medium", reward: d.reward || "", notes: d.notes || "", milestoneBadge: d.milestoneBadge || "" });
    setShowNew(false);
  }

  function save() {
    const payload = { ...form, reward: form.reward || undefined, notes: form.notes || undefined, milestoneBadge: form.milestoneBadge || undefined };
    if (editing !== null) {
      updateDream.mutate({ id: editing, ...payload } as any, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    } else {
      createDream.mutate(payload as any, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    }
  }

  function markCompleted(d: any) {
    const today = new Date().toISOString().slice(0, 10);
    updateDream.mutate({ id: d.id, status: "completed", progress: 100, completedDate: today } as any, { onSuccess: () => qc.invalidateQueries() });
  }

  function markIncomplete(d: any) {
    updateDream.mutate({ id: d.id, status: "active", progress: d.progress || 0, completedDate: "" } as any, { onSuccess: () => qc.invalidateQueries() });
  }

  const filtered = filterCat === "All" ? dreams : dreams.filter((d: any) => d.category === filterCat);
  const grouped = DREAM_CATEGORIES.reduce((acc, cat) => {
    const items = filtered.filter((d: any) => d.category === cat);
    if (items.length) acc[cat] = items;
    return acc;
  }, {} as Record<string, any[]>);

  const completed = dreams.filter((d: any) => d.status === "completed").length;
  const total = dreams.length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold">Dreams & Goals</h2>
          <p className="text-sm text-muted-foreground mt-1">{completed}/{total} completed · {total > 0 ? Math.round((completed/total)*100) : 0}% done</p>
        </div>
        <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => { setShowNew(true); setEditing(null); }}>
          <PlusCircle className="w-4 h-4 mr-2" /> Add Goal
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {["All", ...DREAM_CATEGORIES].map(cat => (
          <button key={cat} onClick={() => setFilterCat(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${filterCat === cat ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:border-primary/40"}`}>
            {CATEGORY_EMOJIS[cat] || "📂"} {cat}
          </button>
        ))}
      </div>

      {/* Form */}
      {(showNew || editing !== null) && (
        <Card className="bg-card border-primary/50">
          <CardContent className="p-6 space-y-4">
            <h3 className="font-bold">{editing !== null ? "✏️ Edit Goal" : "➕ New Goal"}</h3>
            <div className="grid gap-3">
              <div className="space-y-1"><Label>Goal Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Reach 1,000 Subscribers" /></div>
              <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} /></div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="space-y-1"><Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{DREAM_CATEGORIES.map(c => <SelectItem key={c} value={c}>{CATEGORY_EMOJIS[c]} {c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1"><Label>Priority (Low=1)</Label>
                  <Select value={String(form.difficulty)} onValueChange={v => setForm(f => ({ ...f, difficulty: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{["Low","Medium","High","Legendary"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1"><Label>Progress %</Label><Input type="number" min={0} max={100} value={form.progress} onChange={e => setForm(f => ({ ...f, progress: +e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Reward</Label><Input value={form.reward} onChange={e => setForm(f => ({ ...f, reward: e.target.value }))} placeholder="What you get when done" /></div>
                <div className="space-y-1"><Label>Milestone Badge</Label><Input value={form.milestoneBadge} onChange={e => setForm(f => ({ ...f, milestoneBadge: e.target.value }))} placeholder="e.g. Silver Play Button 🥈" /></div>
              </div>
              <div className="space-y-1"><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Private notes about this goal..." /></div>
            </div>
            <div className="flex gap-2"><Button size="sm" className="bg-primary text-primary-foreground" onClick={save}>Save Goal</Button><Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button></div>
          </CardContent>
        </Card>
      )}

      {/* Goals by Category */}
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat}>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <span>{CATEGORY_EMOJIS[cat]}</span> {cat}
            <span className="text-xs px-1.5 py-0.5 bg-muted rounded-full">{(items as any[]).filter((d:any)=>d.status==="completed").length}/{(items as any[]).length}</span>
          </h3>
          <div className="space-y-2 mb-6">
            {(items as any[]).map((d: any) => (
              <Card key={d.id} className={`bg-card hover:border-primary/30 transition-colors ${d.status === "completed" ? "border-green-500/30 bg-green-500/5" : ""}`}>
                <CardContent className="p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {d.status === "completed"
                      ? <Check className="w-4 h-4 text-green-400 shrink-0" />
                      : <div className="w-4 h-4 rounded-full border border-muted-foreground/30 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${d.status === "completed" ? "line-through text-muted-foreground" : ""}`}>{d.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {d.difficulty && <span className="text-[10px] text-muted-foreground">{d.difficulty}</span>}
                        {d.status === "completed" && d.completedDate && <span className="text-[10px] text-green-400">✅ {new Date(d.completedDate).toLocaleDateString()}</span>}
                        {d.status !== "completed" && <span className="text-[10px] text-muted-foreground">{d.progress}%</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0 flex-wrap justify-end">
                    {d.status !== "completed"
                      ? <Button size="sm" variant="ghost" className="h-7 text-[10px] text-green-400 hover:text-green-300 hover:bg-green-500/10 px-2" onClick={() => markCompleted(d)}>✅ Complete</Button>
                      : <Button size="sm" variant="ghost" className="h-7 text-[10px] text-muted-foreground px-2" onClick={() => markIncomplete(d)}>↩ Undo</Button>}
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => startEdit(d)}><Pencil className="w-3 h-3" /></Button>
                    <DeleteBtn onDelete={() => deleteDream.mutate({ id: d.id }, { onSuccess: () => qc.invalidateQueries() })} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TimelineTab() {
  const qc = useQueryClient();
  const { data: events } = useListTimelineEvents({});
  const createEvent = useCreateTimelineEvent();
  const updateEvent = useUpdateTimelineEvent();
  const deleteEvent = useDeleteTimelineEvent();
  const [editing, setEditing] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ date: "", title: "", description: "", category: "Milestone" });

  function resetForm() { setForm({ date: "", title: "", description: "", category: "Milestone" }); setShowNew(false); setEditing(null); }
  function startEdit(e: any) { setEditing(e.id); setForm({ date: e.date?.slice(0, 10) || "", title: e.title, description: e.description || "", category: e.category || "Milestone" }); setShowNew(false); }
  function save() {
    if (editing !== null) updateEvent.mutate({ id: editing, ...form }, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    else createEvent.mutate(form as any, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Timeline Events" desc="Manage your journey milestones" onAdd={() => { setShowNew(true); setEditing(null); }} />
      {(showNew || editing !== null) && (
        <Card className="bg-card border-primary/50"><CardContent className="p-6 space-y-4">
          <h3 className="font-bold">{editing !== null ? "Edit Event" : "New Event"}</h3>
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
              <div className="space-y-1"><Label>Category</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["Milestone", "Streaming", "Content", "Personal", "Achievement", "Goal"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} /></div>
          </div>
          <div className="flex gap-2"><Button size="sm" className="bg-primary text-primary-foreground" onClick={save}>Save</Button><Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button></div>
        </CardContent></Card>
      )}
      <div className="space-y-3">
        {events?.map((e: any) => (
          <Card key={e.id} className="bg-card hover:border-primary/30 transition-colors">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1"><Badge variant="outline" className="text-xs">{e.category}</Badge><span className="text-xs text-muted-foreground">{e.date?.slice(0, 10)}</span></div>
                <p className="font-medium">{e.title}</p>
                {e.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{e.description}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(e)}><Pencil className="w-3 h-3" /></Button>
                <DeleteBtn onDelete={() => deleteEvent.mutate({ id: e.id }, { onSuccess: () => qc.invalidateQueries() })} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StoryTab() {
  const qc = useQueryClient();
  const { data: chapters } = useListStoryChapters();
  const createChapter = useCreateStoryChapter();
  const updateChapter = useUpdateStoryChapter();
  const deleteChapter = useDeleteStoryChapter();
  const [editing, setEditing] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", slug: "", order: 1, summary: "", content: "" });

  function resetForm() { setForm({ title: "", slug: "", order: 1, summary: "", content: "" }); setShowNew(false); setEditing(null); }
  function startEdit(c: any) { setEditing(c.id); setForm({ title: c.title, slug: c.slug, order: c.order, summary: c.summary || "", content: c.content || "" }); setShowNew(false); }
  function save() {
    if (editing !== null) updateChapter.mutate({ id: editing, ...form }, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    else createChapter.mutate(form as any, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="My Story Chapters" desc="Edit the chapters of your journey" onAdd={() => { setShowNew(true); setEditing(null); }} />
      {(showNew || editing !== null) && (
        <Card className="bg-card border-primary/50"><CardContent className="p-6 space-y-4">
          <h3 className="font-bold">{editing !== null ? "Edit Chapter" : "New Chapter"}</h3>
          <div className="grid gap-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: editing === null ? e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') : f.slug }))} /></div>
              <div className="space-y-1"><Label>Order</Label><Input type="number" value={form.order} onChange={e => setForm(f => ({ ...f, order: +e.target.value }))} /></div>
            </div>
            <div className="space-y-1"><Label>Short Summary</Label><Input value={form.summary} onChange={e => setForm(f => ({ ...f, summary: e.target.value }))} placeholder="One-line chapter summary" /></div>
            <div className="space-y-1"><Label>Full Content</Label><Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={6} placeholder="Write the full chapter text here..." /></div>
          </div>
          <div className="flex gap-2"><Button size="sm" className="bg-primary text-primary-foreground" onClick={save}>Save</Button><Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button></div>
        </CardContent></Card>
      )}
      <div className="space-y-3">
        {chapters?.map((c: any) => (
          <Card key={c.id} className="bg-card hover:border-primary/30 transition-colors">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1"><Badge className="bg-primary/20 text-primary border-primary/40 text-xs">Chapter {c.order}</Badge></div>
                <p className="font-medium">{c.title}</p>
                {c.summary && <p className="text-xs text-muted-foreground">{c.summary}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(c)}><Pencil className="w-3 h-3" /></Button>
                <DeleteBtn onDelete={() => deleteChapter.mutate({ id: c.id }, { onSuccess: () => qc.invalidateQueries() })} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AchievementsTab() {
  const qc = useQueryClient();
  const { data: achievements } = useListAchievements({});
  const createAchievement = useCreateAchievement();
  const updateAchievement = useUpdateAchievement();
  const deleteAchievement = useDeleteAchievement();
  const [editing, setEditing] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Streaming", platform: "YouTube", date: "", milestone: "" });

  function resetForm() { setForm({ title: "", description: "", category: "Streaming", platform: "YouTube", date: "", milestone: "" }); setShowNew(false); setEditing(null); }
  function startEdit(a: any) { setEditing(a.id); setForm({ title: a.title, description: a.description || "", category: a.category || "Streaming", platform: a.platform || "YouTube", date: a.date?.slice(0, 10) || "", milestone: a.milestone || "" }); setShowNew(false); }
  function save() {
    if (editing !== null) updateAchievement.mutate({ id: editing, ...form }, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    else createAchievement.mutate(form as any, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Achievements" desc="Trophy wall — your wins and milestones" onAdd={() => { setShowNew(true); setEditing(null); }} />
      {(showNew || editing !== null) && (
        <Card className="bg-card border-primary/50"><CardContent className="p-6 space-y-4">
          <h3 className="font-bold">{editing !== null ? "Edit Achievement" : "New Achievement"}</h3>
          <div className="grid gap-3">
            <div className="space-y-1"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. First 100 Subscribers" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Platform</Label>
                <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["YouTube", "TikTok", "Twitch", "Kick", "Instagram", "Twitter", "Discord", "Other"].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Date Achieved</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            </div>
            <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} /></div>
          </div>
          <div className="flex gap-2"><Button size="sm" className="bg-primary text-primary-foreground" onClick={save}>Save</Button><Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button></div>
        </CardContent></Card>
      )}
      <div className="space-y-3">
        {achievements?.map((a: any) => (
          <Card key={a.id} className="bg-card hover:border-primary/30 transition-colors">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1"><div className="flex items-center gap-2 mb-1"><Badge variant="outline" className="text-xs">{a.platform}</Badge><span className="text-xs text-muted-foreground">{a.date?.slice(0, 10)}</span></div><p className="font-medium">{a.title}</p></div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(a)}><Pencil className="w-3 h-3" /></Button>
                <DeleteBtn onDelete={() => deleteAchievement.mutate({ id: a.id }, { onSuccess: () => qc.invalidateQueries() })} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function VideosTab() {
  const qc = useQueryClient();
  const { data: videos } = useListVideos({});
  const createVideo = useCreateVideo();
  const updateVideo = useUpdateVideo();
  const deleteVideo = useDeleteVideo();
  const [editing, setEditing] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", platform: "YouTube", videoId: "", category: "Stream", thumbnailUrl: "" });

  function resetForm() { setForm({ title: "", description: "", platform: "YouTube", videoId: "", category: "Stream", thumbnailUrl: "" }); setShowNew(false); setEditing(null); }
  function startEdit(v: any) { setEditing(v.id); setForm({ title: v.title, description: v.description || "", platform: v.platform || "YouTube", videoId: v.videoId || "", category: v.category || "Stream", thumbnailUrl: v.thumbnailUrl || "" }); setShowNew(false); }
  function save() {
    if (editing !== null) updateVideo.mutate({ id: editing, ...form }, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    else createVideo.mutate(form as any, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Video Library" desc="Add YouTube/TikTok/Twitch video links" onAdd={() => { setShowNew(true); setEditing(null); }} />
      {(showNew || editing !== null) && (
        <Card className="bg-card border-primary/50"><CardContent className="p-6 space-y-4">
          <h3 className="font-bold">{editing !== null ? "Edit Video" : "Add Video"}</h3>
          <div className="grid gap-3">
            <div className="space-y-1"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Platform</Label>
                <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["YouTube", "TikTok", "Twitch", "Kick"].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Video ID</Label><Input value={form.videoId} onChange={e => setForm(f => ({ ...f, videoId: e.target.value }))} placeholder="YouTube video ID" /></div>
            </div>
            <div className="space-y-1"><Label>Thumbnail URL (optional)</Label><Input value={form.thumbnailUrl} onChange={e => setForm(f => ({ ...f, thumbnailUrl: e.target.value }))} placeholder="https://..." /></div>
            <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} /></div>
          </div>
          <div className="flex gap-2"><Button size="sm" className="bg-primary text-primary-foreground" onClick={save}>Save</Button><Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button></div>
        </CardContent></Card>
      )}
      <div className="space-y-3">
        {videos?.map((v: any) => (
          <Card key={v.id} className="bg-card hover:border-primary/30 transition-colors">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1"><div className="flex items-center gap-2 mb-1"><Badge variant="outline" className="text-xs">{v.platform}</Badge></div><p className="font-medium">{v.title}</p><p className="text-xs text-muted-foreground">{v.videoId}</p></div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(v)}><Pencil className="w-3 h-3" /></Button>
                <DeleteBtn onDelete={() => deleteVideo.mutate({ id: v.id }, { onSuccess: () => qc.invalidateQueries() })} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function BlogTab() {
  const qc = useQueryClient();
  const { data: posts } = useListBlogPosts({});
  const createPost = useCreateBlogPost();
  const updatePost = useUpdateBlogPost();
  const deletePost = useDeleteBlogPost();
  const [editing, setEditing] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", slug: "", content: "", excerpt: "", category: "Journal", published: true });

  function resetForm() { setForm({ title: "", slug: "", content: "", excerpt: "", category: "Journal", published: true }); setShowNew(false); setEditing(null); }
  function startEdit(p: any) { setEditing(p.id); setForm({ title: p.title, slug: p.slug, content: p.content || "", excerpt: p.excerpt || "", category: p.category || "Journal", published: p.published ?? true }); setShowNew(false); }
  function save() {
    if (editing !== null) updatePost.mutate({ id: editing, ...form }, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
    else createPost.mutate(form as any, { onSuccess: () => { resetForm(); qc.invalidateQueries(); } });
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Blog / Journal" desc="Write blog posts and journal entries" onAdd={() => { setShowNew(true); setEditing(null); }} />
      {(showNew || editing !== null) && (
        <Card className="bg-card border-primary/50"><CardContent className="p-6 space-y-4">
          <h3 className="font-bold">{editing !== null ? "Edit Post" : "New Blog Post"}</h3>
          <div className="grid gap-3">
            <div className="space-y-1"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: editing === null ? e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') : f.slug }))} /></div>
            <div className="space-y-1"><Label>Excerpt (short summary)</Label><Textarea value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))} rows={2} /></div>
            <div className="space-y-1"><Label>Full Content</Label><Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={8} placeholder="Write your blog post here..." /></div>
            <div className="flex items-center gap-4">
              <div className="space-y-1 flex-1"><Label>Category</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["Journal", "Story", "Reflection", "Update", "Announcement"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <label className="flex items-center gap-2 text-sm mt-5 cursor-pointer"><input type="checkbox" checked={form.published} onChange={e => setForm(f => ({ ...f, published: e.target.checked }))} /> Published</label>
            </div>
          </div>
          <div className="flex gap-2"><Button size="sm" className="bg-primary text-primary-foreground" onClick={save}>Save</Button><Button size="sm" variant="outline" onClick={resetForm}>Cancel</Button></div>
        </CardContent></Card>
      )}
      <div className="space-y-3">
        {posts?.map((p: any) => (
          <Card key={p.id} className="bg-card hover:border-primary/30 transition-colors">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1"><div className="flex items-center gap-2 mb-1"><Badge variant="outline" className="text-xs">{p.category}</Badge>{!p.published && <Badge className="text-xs bg-yellow-500/20 text-yellow-400 border-yellow-500/40">Draft</Badge>}</div><p className="font-medium">{p.title}</p><p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{p.excerpt}</p></div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(p)}><Pencil className="w-3 h-3" /></Button>
                <DeleteBtn onDelete={() => deletePost.mutate({ id: p.id }, { onSuccess: () => qc.invalidateQueries() })} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CommunityTab() {
  const qc = useQueryClient();
  const { data: messages } = useListCommunityMessages();
  const approveMsg = useApproveCommunityMessage();
  const deleteMsg = useDeleteCommunityMessage();
  const [filter, setFilter] = useState<"pending" | "approved" | "all">("pending");

  const filtered = messages?.filter(m => {
    if (filter === "pending") return !m.approved;
    if (filter === "approved") return m.approved;
    return true;
  }) || [];

  return (
    <div className="space-y-6">
      <SectionHeader title="Community Messages" desc="Approve or reject fan messages before they appear publicly" />
      <div className="flex gap-2">
        {(["pending", "approved", "all"] as const).map(f => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} className={filter === f ? "bg-primary text-primary-foreground" : ""} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)} {f === "pending" && messages?.filter(m => !m.approved).length ? `(${messages.filter(m => !m.approved).length})` : ""}
          </Button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.length === 0 && <p className="text-muted-foreground text-sm italic">No messages in this category.</p>}
        {filtered.map(m => (
          <Card key={m.id} className="bg-card">
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div><p className="font-bold">{m.name}</p><p className="text-xs text-muted-foreground capitalize">{m.type} · {new Date(m.createdAt).toLocaleDateString()}</p></div>
                <div className="flex items-center gap-2">
                  {m.approved ? <Badge className="bg-green-500/20 text-green-400 border-green-500/40 text-xs">Approved</Badge> : <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/40 text-xs">Pending</Badge>}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{m.text}</p>
              <div className="flex gap-2 justify-end">
                {!m.approved && <Button size="sm" className="h-7 text-xs bg-primary text-primary-foreground" onClick={() => approveMsg.mutate(m.id, { onSuccess: () => qc.invalidateQueries() })}><Check className="w-3 h-3 mr-1" /> Approve</Button>}
                <DeleteBtn onDelete={() => deleteMsg.mutate({ id: m.id }, { onSuccess: () => qc.invalidateQueries() })} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StreamTab() {
  const qc = useQueryClient();
  const { data: streamStatus } = useGetStreamStatus();
  const updateStream = useUpdateStreamStatus();
  const [form, setForm] = useState({ isLive: false, platform: "Twitch", title: "", game: "", streamUrl: "" });
  const [loaded, setLoaded] = useState(false);

  if (streamStatus && !loaded) { setForm({ isLive: streamStatus.isLive || false, platform: streamStatus.platform || "Twitch", title: streamStatus.title || "", game: streamStatus.game || "", streamUrl: streamStatus.streamUrl || "" }); setLoaded(true); }

  function save() { updateStream.mutate(form as any, { onSuccess: () => qc.invalidateQueries() }); }

  return (
    <div className="space-y-6">
      <SectionHeader title="Stream Status" desc="Control the live badge that appears across the entire site" />
      <Card className="bg-card border-border">
        <CardContent className="p-6 space-y-6">
          <div className={`flex items-center justify-between p-4 rounded-xl border ${form.isLive ? 'border-red-500/50 bg-red-500/5' : 'border-border bg-background'}`}>
            <div>
              <p className="font-bold text-lg">{form.isLive ? "🔴 Currently LIVE" : "⚫ Currently Offline"}</p>
              <p className="text-sm text-muted-foreground">Toggle to update the live badge across the website</p>
            </div>
            <Button variant={form.isLive ? "destructive" : "default"} className={!form.isLive ? "bg-red-500 hover:bg-red-600 text-white" : ""} onClick={() => setForm(f => ({ ...f, isLive: !f.isLive }))}>
              {form.isLive ? "Go Offline" : "Go Live"}
            </Button>
          </div>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>Platform</Label>
                <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["Twitch", "Kick", "YouTube", "TikTok"].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Game / Category</Label><Input value={form.game} onChange={e => setForm(f => ({ ...f, game: e.target.value }))} placeholder="e.g. GTA V" /></div>
            </div>
            <div className="space-y-1"><Label>Stream Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Road to 1K Subscribers" /></div>
            <div className="space-y-1"><Label>Stream URL (optional)</Label><Input value={form.streamUrl} onChange={e => setForm(f => ({ ...f, streamUrl: e.target.value }))} placeholder="https://twitch.tv/speedorage" /></div>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 w-full" onClick={save} disabled={updateStream.isPending}>
            {updateStream.isPending ? "Saving..." : "Save Stream Status"}
          </Button>
          {updateStream.isSuccess && <p className="text-center text-sm text-green-400">✓ Stream status updated across the site</p>}
        </CardContent>
      </Card>
    </div>
  );
}

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  youtube: <Youtube className="w-4 h-4" />,
  tiktok: <SiTiktok className="w-4 h-4" />,
  instagram: <Instagram className="w-4 h-4" />,
  twitch: <Twitch className="w-4 h-4" />,
  kick: <SiKick className="w-4 h-4" />,
  twitter: <Twitter className="w-4 h-4" />,
  facebook: <Facebook className="w-4 h-4" />,
  discord: <SiDiscord className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
};

function SocialTab() {
  const { data: socialLinks } = useSocialLinks();
  const updateLink = useUpdateSocialLink();
  const [forms, setForms] = useState<Record<string, { url: string; handle: string }>>({});
  const [saved, setSaved] = useState<string | null>(null);

  function getForm(platform: string) {
    if (forms[platform]) return forms[platform];
    const link = socialLinks?.find(l => l.platform === platform);
    return { url: link?.url || "", handle: link?.handle || "" };
  }

  function save(platform: string) {
    const f = getForm(platform);
    updateLink.mutate({ platform, url: f.url, handle: f.handle }, { onSuccess: () => { setSaved(platform); setTimeout(() => setSaved(null), 2000); } });
  }

  const platforms = ["youtube", "tiktok", "twitch", "kick", "instagram", "twitter", "facebook", "discord", "email"];

  return (
    <div className="space-y-6">
      <SectionHeader title="Social Media Links" desc="Update your social links — they appear on the homepage and connect section" />
      <div className="space-y-4">
        {platforms.map(platform => {
          const f = getForm(platform);
          const label = platform.charAt(0).toUpperCase() + platform.slice(1);
          return (
            <Card key={platform} className="bg-card border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="text-primary">{PLATFORM_ICONS[platform]}</div>
                  <p className="font-semibold">{platform === "twitter" ? "X (Twitter)" : label}</p>
                  {saved === platform && <Badge className="bg-green-500/20 text-green-400 border-green-500/40 text-xs">Saved!</Badge>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">{platform === "email" ? "Email Address" : "Profile URL"}</Label>
                    <Input value={f.url} onChange={e => setForms(prev => ({ ...prev, [platform]: { ...getForm(platform), url: e.target.value } }))} placeholder={platform === "email" ? "you@gmail.com" : `https://${platform}.com/speedorage`} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Handle / Username</Label>
                    <Input value={f.handle} onChange={e => setForms(prev => ({ ...prev, [platform]: { ...getForm(platform), handle: e.target.value } }))} placeholder="@speedorage" />
                  </div>
                </div>
                <Button size="sm" className="mt-3 bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => save(platform)}>Save</Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function ProfileTab() {
  const { data: settings } = useSiteSettings();
  const updateSettings = useUpdateSiteSettings();
  const [form, setForm] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const currentSettings = { ...settings, ...form };

  function set(key: string, value: string) { setForm(prev => ({ ...prev, [key]: value })); }
  function save() { updateSettings.mutate(form, { onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2000); setForm({}); } }); }

  return (
    <div className="space-y-6">
      <SectionHeader title="Profile & Homepage" desc="Edit your profile info, bio, and hero section" />
      <div className="space-y-4">
        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="text-base">Profile Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label>Real Name</Label><Input value={currentSettings.profile_name || ""} onChange={e => set("profile_name", e.target.value)} /></div>
              <div className="space-y-1"><Label>Creator Name</Label><Input value={currentSettings.profile_creator_name || ""} onChange={e => set("profile_creator_name", e.target.value)} /></div>
            </div>
            <div className="space-y-1"><Label>Country</Label><Input value={currentSettings.profile_country || ""} onChange={e => set("profile_country", e.target.value)} placeholder="Ghana 🇬🇭" /></div>
            <div className="space-y-1"><Label>Your Big Dream</Label><Input value={currentSettings.profile_dream || ""} onChange={e => set("profile_dream", e.target.value)} /></div>
            <div className="space-y-1"><Label>Current Status</Label><Input value={currentSettings.profile_status || ""} onChange={e => set("profile_status", e.target.value)} /></div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="text-base">Hero Section</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1"><Label>Hero Tagline</Label><Input value={currentSettings.hero_tagline || ""} onChange={e => set("hero_tagline", e.target.value)} placeholder="The Journey Has Begun" /></div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader><CardTitle className="text-base">About Me Section</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1"><Label>About Me Text</Label><Textarea value={currentSettings.about_me || ""} onChange={e => set("about_me", e.target.value)} rows={6} placeholder="Write your bio here..." /></div>
          </CardContent>
        </Card>

        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 w-full" onClick={save} disabled={updateSettings.isPending}>
          {updateSettings.isPending ? "Saving..." : "Save All Changes"}
        </Button>
        {saved && <p className="text-center text-sm text-green-400">✓ Profile updated</p>}
      </div>
    </div>
  );
}

function StatsTab() {
  const { data: stats } = useGetStats();
  const updateStats = useUpdateStats();
  const [form, setForm] = useState<Record<string, number | string>>({});
  const [saved, setSaved] = useState(false);

  const current = { ...stats, ...form };
  function set(key: string, value: number | string) { setForm(prev => ({ ...prev, [key]: value })); }
  function save() { updateStats.mutate(form as any, { onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2000); } }); }

  return (
    <div className="space-y-6">
      <SectionHeader title="Statistics" desc="Update follower counts, views, and current goal" />
      <Card className="bg-card border-border">
        <CardHeader><CardTitle className="text-base">Platform Stats</CardTitle><CardDescription>Update these whenever your numbers change</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { key: "youtubeSubscribers", label: "YouTube Subscribers" },
              { key: "youtubeViews", label: "YouTube Views" },
              { key: "tiktokFollowers", label: "TikTok Followers" },
              { key: "instagramFollowers", label: "Instagram Followers" },
              { key: "twitchFollowers", label: "Twitch Followers" },
              { key: "kickFollowers", label: "Kick Followers" },
              { key: "totalVideos", label: "Total Videos" },
              { key: "totalStreams", label: "Total Streams" },
              { key: "countriesReached", label: "Countries Reached" },
            ].map(({ key, label }) => (
              <div key={key} className="space-y-1">
                <Label className="text-xs">{label}</Label>
                <Input type="number" value={(current as any)[key] ?? 0} onChange={e => set(key, +e.target.value)} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader><CardTitle className="text-base">Current Goal / Mission</CardTitle><CardDescription>Displayed on the homepage as your active mission</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1"><Label>Goal Title</Label><Input value={(current as any).currentGoalTitle || ""} onChange={e => set("currentGoalTitle", e.target.value)} placeholder="Reach 1,000 Subscribers" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><Label>Target Number</Label><Input type="number" value={(current as any).currentGoalTarget ?? 1000} onChange={e => set("currentGoalTarget", +e.target.value)} /></div>
            <div className="space-y-1"><Label>Current Progress</Label><Input type="number" value={(current as any).currentGoalCurrent ?? 0} onChange={e => set("currentGoalCurrent", +e.target.value)} /></div>
          </div>
          <div className="space-y-1"><Label>Goal Message</Label><Textarea value={(current as any).currentGoalMessage || ""} onChange={e => set("currentGoalMessage", e.target.value)} rows={2} /></div>
        </CardContent>
      </Card>

      <Button className="bg-primary text-primary-foreground hover:bg-primary/90 w-full" onClick={save} disabled={updateStats.isPending}>
        {updateStats.isPending ? "Saving..." : "Save Statistics"}
      </Button>
      {saved && <p className="text-center text-sm text-green-400">✓ Stats updated</p>}
    </div>
  );
}

// ── Main Admin Dashboard ─────────────────────────────────────────────────────

export default function AdminDashboard({ onLogout }: { onLogout?: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: messages } = useListCommunityMessages();
  const pendingCount = messages?.filter(m => !m.approved).length || 0;

  const TAB_CONTENT: Record<Tab, React.ReactNode> = {
    dashboard: <DashboardTab />,
    updates: <UpdatesTab />,
    dreams: <DreamsTab />,
    timeline: <TimelineTab />,
    story: <StoryTab />,
    achievements: <AchievementsTab />,
    videos: <VideosTab />,
    blog: <BlogTab />,
    gallery: <Card className="bg-card"><CardContent className="p-8 text-center text-muted-foreground">Gallery upload coming soon — requires file storage setup.</CardContent></Card>,
    community: <CommunityTab />,
    stream: <StreamTab />,
    social: <SocialTab />,
    profile: <ProfileTab />,
    stats: <StatsTab />,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <div className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</Button>
            <div className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded tracking-wider">ADMIN</div>
            <h1 className="font-bold hidden sm:block">Command Center</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground hidden sm:block">Speedorage Admin</span>
            <Button size="sm" variant="outline" className="text-xs h-8" onClick={onLogout}>
              Lock
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto py-6 px-4">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className={`${sidebarOpen ? "block" : "hidden"} md:block md:w-56 shrink-0`}>
            <nav className="space-y-1 sticky top-20">
              {NAV_ITEMS.map(item => {
                const badge = item.id === "community" ? pendingCount : 0;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === item.id ? "bg-primary/10 text-primary font-medium border border-primary/20" : "text-muted-foreground hover:text-foreground hover:bg-card"}`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {badge > 0 && <span className="ml-auto bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full">{badge}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {TAB_CONTENT[activeTab]}
          </div>
        </div>
      </div>
    </div>
  );
}
