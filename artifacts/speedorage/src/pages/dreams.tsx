import { useState, useEffect, useRef } from "react";
import { Layout } from "@/components/layout/Layout";
import { useListDreams } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Trophy, Target, Flame, Star, ChevronDown, ChevronUp } from "lucide-react";

const CATEGORIES = [
  { id: "All", label: "All Goals", emoji: "🌟" },
  { id: "Streaming", label: "Streaming", emoji: "🎮" },
  { id: "YouTube", label: "YouTube", emoji: "📺" },
  { id: "Social Media", label: "Social Media", emoji: "📱" },
  { id: "Collaboration", label: "Collabs", emoji: "🤝" },
  { id: "Travel", label: "Travel", emoji: "🌍" },
  { id: "Career", label: "Career", emoji: "💻" },
  { id: "Personal", label: "Personal", emoji: "❤️" },
  { id: "Legendary", label: "Legendary", emoji: "🏆" },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  Low: "bg-green-500/20 text-green-400 border-green-500/30",
  Medium: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  High: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  Legendary: "bg-primary/20 text-primary border-primary/30",
};

function Confetti({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles: Array<{ x: number; y: number; vx: number; vy: number; color: string; size: number; rot: number; rotSpeed: number }> = [];
    const colors = ["#D4AF37", "#FFD700", "#FFFFFF", "#4FC3F7", "#81C784"];
    for (let i = 0; i < 120; i++) {
      particles.push({ x: Math.random() * canvas.width, y: -20, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 3 + 2, color: colors[Math.floor(Math.random() * colors.length)], size: Math.random() * 8 + 4, rot: Math.random() * 360, rotSpeed: (Math.random() - 0.5) * 6 });
    }
    let frame = 0;
    function draw() {
      if (frame > 180) { ctx!.clearRect(0, 0, canvas.width, canvas.height); return; }
      ctx!.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.rot += p.rotSpeed;
        ctx!.save(); ctx!.translate(p.x, p.y); ctx!.rotate(p.rot * Math.PI / 180);
        ctx!.fillStyle = p.color; ctx!.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx!.restore();
      });
      frame++;
      requestAnimationFrame(draw);
    }
    draw();
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50" />;
}

function JourneyProgress({ dreams }: { dreams: any[] }) {
  const total = dreams.length;
  const completed = dreams.filter(d => d.status === "completed").length;
  const inProgress = dreams.filter(d => d.status === "active" && d.progress > 0).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const nextGoal = dreams.find(d => d.status === "active");
  const lastCompleted = dreams.filter(d => d.status === "completed").sort((a, b) => (b.completedDate || "").localeCompare(a.completedDate || ""))[0];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
      className="mb-16 p-8 rounded-2xl border border-primary/30 bg-card/60 backdrop-blur space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <Trophy className="w-6 h-6 text-primary" />
        <h2 className="text-xl font-bold">Journey Progress</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Goals", value: total, icon: <Target className="w-5 h-5 text-muted-foreground" /> },
          { label: "Completed", value: completed, icon: <CheckCircle2 className="w-5 h-5 text-green-400" /> },
          { label: "In Progress", value: inProgress, icon: <Flame className="w-5 h-5 text-orange-400" /> },
          { label: "Completion", value: `${pct}%`, icon: <Star className="w-5 h-5 text-primary" /> },
        ].map(({ label, value, icon }) => (
          <div key={label} className="bg-background/50 rounded-xl p-4 flex items-center gap-3">
            {icon}
            <div>
              <p className="text-2xl font-extrabold text-primary">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Overall completion</span><span className="text-primary font-bold">{pct}%</span>
        </div>
        <Progress value={pct} className="h-3" />
      </div>
      <div className="grid md:grid-cols-2 gap-4 text-sm">
        {nextGoal && (
          <div className="flex items-start gap-2 p-3 bg-background/40 rounded-lg border border-border">
            <Target className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div><p className="text-muted-foreground text-xs mb-0.5">Next Goal</p><p className="font-medium">{nextGoal.title}</p></div>
          </div>
        )}
        {lastCompleted && (
          <div className="flex items-start gap-2 p-3 bg-green-500/5 rounded-lg border border-green-500/20">
            <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
            <div><p className="text-muted-foreground text-xs mb-0.5">Latest Completed</p><p className="font-medium">{lastCompleted.title}</p></div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function GoalCard({ dream, index }: { dream: any; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const isCompleted = dream.status === "completed";

  return (
    <motion.div
      key={dream.id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4) }}
      viewport={{ once: true }}
    >
      <Card className={`group h-full border transition-all duration-300 ${
        isCompleted
          ? "border-green-500/40 bg-green-500/5 shadow-[0_0_20px_rgba(74,222,128,0.08)]"
          : "border-border bg-card hover:border-primary/40"
      }`}>
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              {isCompleted
                ? <CheckCircle2 className="w-5 h-5 text-green-400" />
                : <Circle className="w-5 h-5 text-muted-foreground/40" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className={`font-semibold leading-tight ${isCompleted ? "line-through text-muted-foreground" : ""}`}>
                  {dream.title}
                </h3>
                {dream.difficulty && (
                  <Badge className={`text-[10px] shrink-0 border ${DIFFICULTY_COLORS[dream.difficulty] || "bg-muted/30 text-muted-foreground border-border"}`}>
                    {dream.difficulty}
                  </Badge>
                )}
              </div>
              {isCompleted && dream.completedDate && (
                <p className="text-xs text-green-400 mb-2 font-medium">
                  ✅ Achieved {new Date(dream.completedDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </p>
              )}
              {dream.milestoneBadge && (
                <p className="text-xs text-primary mb-2">🏅 {dream.milestoneBadge}</p>
              )}
              {dream.description && (
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{dream.description}</p>
              )}
              {!isCompleted && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Progress</span><span className="font-medium">{dream.progress}%</span>
                  </div>
                  <Progress value={dream.progress} className="h-1.5" />
                </div>
              )}
              {(dream.notes || dream.reward) && (
                <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary mt-2 transition-colors">
                  {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  {expanded ? "Less" : "More details"}
                </button>
              )}
              <AnimatePresence>
                {expanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mt-3 space-y-2 pt-3 border-t border-border/50">
                      {dream.reward && <p className="text-xs text-muted-foreground"><span className="text-primary font-medium">Reward: </span>{dream.reward}</p>}
                      {dream.notes && <p className="text-xs text-muted-foreground"><span className="text-foreground font-medium">Notes: </span>{dream.notes}</p>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Dreams() {
  const { data: dreams = [], isLoading } = useListDreams({});
  const [activeCategory, setActiveCategory] = useState("All");
  const [showCompleted, setShowCompleted] = useState(true);
  const [confetti, setConfetti] = useState(false);

  const filtered = dreams.filter(d =>
    activeCategory === "All" ? true : d.category === activeCategory
  );
  const active = filtered.filter(d => d.status !== "completed");
  const completed = filtered.filter(d => d.status === "completed");

  useEffect(() => {
    if (completed.length > 0) {
      const timer = setTimeout(() => setConfetti(true), 600);
      const off = setTimeout(() => setConfetti(false), 4000);
      return () => { clearTimeout(timer); clearTimeout(off); };
    }
  }, []);

  return (
    <Layout>
      <Confetti active={confetti} />
      <div className="container max-w-6xl mx-auto py-12 px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
            Dream <span className="text-primary">Tracker</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manifesting reality. Every goal achieved is a chapter written.
          </p>
        </motion.div>

        {/* Journey Progress */}
        {!isLoading && dreams.length > 0 && <JourneyProgress dreams={dreams} />}

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-10 scrollbar-none">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <span>{cat.emoji}</span> {cat.label}
              <span className={`ml-1 text-xs px-1.5 rounded-full ${activeCategory === cat.id ? "bg-white/20" : "bg-muted"}`}>
                {cat.id === "All" ? dreams.length : dreams.filter(d => d.category === cat.id).length}
              </span>
            </button>
          ))}
        </div>

        {isLoading && (
          <div className="text-center text-primary animate-pulse py-20">Loading goals...</div>
        )}

        {/* Active Goals */}
        {active.length > 0 && (
          <div className="mb-14">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-400" /> Active Goals
              <Badge variant="outline" className="ml-1">{active.length}</Badge>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {active.map((dream, i) => <GoalCard key={dream.id} dream={dream} index={i} />)}
            </div>
          </div>
        )}

        {/* Completed Goals */}
        {completed.length > 0 && (
          <div>
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className="flex items-center gap-3 mb-6 group"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                Completed Goals
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 border ml-1">{completed.length}</Badge>
              </h2>
              {showCompleted ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>
            <AnimatePresence>
              {showCompleted && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {completed.map((dream, i) => <GoalCard key={dream.id} dream={dream} index={i} />)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-5xl mb-4">🌟</p>
            <p className="text-lg">No goals in this category yet.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
