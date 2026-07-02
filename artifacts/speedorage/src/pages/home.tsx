import { useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  useGetStreamStatus, 
  useRecordVisit, 
  useGetStats,
  useGetFeaturedUpdates,
  useListDreams,
} from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { Youtube, Instagram, Twitch, Facebook, MapPin, Twitter, Mail } from "lucide-react";
import { SiTiktok, SiKick, SiDiscord } from "react-icons/si";

function useSocialLinks() {
  return useQuery({
    queryKey: ["social-links"],
    queryFn: async () => {
      const res = await fetch("/api/social-links");
      if (!res.ok) return [];
      return res.json() as Promise<Array<{ platform: string; url: string; handle: string }>>;
    },
  });
}

function useSiteSettings() {
  return useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const res = await fetch("/api/site-settings");
      if (!res.ok) return {} as Record<string, string>;
      return res.json() as Promise<Record<string, string>>;
    },
  });
}

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  youtube: <Youtube className="w-5 h-5" />,
  tiktok: <SiTiktok className="w-5 h-5" />,
  instagram: <Instagram className="w-5 h-5" />,
  twitch: <Twitch className="w-5 h-5" />,
  kick: <SiKick className="w-5 h-5" />,
  twitter: <Twitter className="w-5 h-5" />,
  facebook: <Facebook className="w-5 h-5" />,
  discord: <SiDiscord className="w-5 h-5" />,
  email: <Mail className="w-5 h-5" />,
};

const PLATFORM_LABELS: Record<string, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  twitch: "Twitch",
  kick: "Kick",
  twitter: "X (Twitter)",
  facebook: "Facebook",
  discord: "Discord",
  email: "Email",
};

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  viewport: { once: true },
};

export default function Home() {
  const recordVisit = useRecordVisit();
  useEffect(() => { recordVisit.mutate({}); }, []);

  const { data: streamStatus } = useGetStreamStatus();
  const { data: stats } = useGetStats();
  const { data: featuredUpdates } = useGetFeaturedUpdates();
  const { data: dreams } = useListDreams({ status: "active" });
  const { data: socialLinks } = useSocialLinks();
  const { data: settings } = useSiteSettings();

  const activeSocialLinks = socialLinks?.filter(l => l.url && l.url.trim() !== "") || [];

  return (
    <Layout>
      <div className="container px-4 py-12 md:py-24 mx-auto max-w-6xl space-y-28">

        {/* ── Hero ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center space-y-8"
        >
          <div className="relative">
            <div className="w-36 h-36 md:w-52 md:h-52 rounded-full border-4 border-primary p-1 shadow-[0_0_40px_rgba(212,175,55,0.3)]">
              <div className="w-full h-full rounded-full bg-card overflow-hidden">
                <img src="/gilbert.png" alt="Gilbert" className="w-full h-full object-cover object-top" />
              </div>
            </div>
            {streamStatus?.isLive && (
              <Badge className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-500 text-white animate-pulse px-3">
                🔴 LIVE NOW
              </Badge>
            )}
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight">
              SPEEDORAGE{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-yellow-600">
                (GILBERT)
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground italic">
              "{settings?.hero_tagline || "The Journey Has Begun"}"
            </p>
            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
              <MapPin className="w-4 h-4 text-primary" />
              <span>{settings?.profile_country || "Ghana 🇬🇭"}</span>
            </div>
          </div>

          {/* Social Quick Links in Hero */}
          {activeSocialLinks.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {activeSocialLinks.map((link) => (
                <a key={link.platform} href={link.platform === "email" ? `mailto:${link.url}` : link.url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="icon" className="rounded-full bg-card hover:bg-primary/20 hover:text-primary hover:border-primary transition-all">
                    {PLATFORM_ICONS[link.platform]}
                  </Button>
                </a>
              ))}
            </div>
          )}

          {/* Stats Strip */}
          {stats && (
            <div className="grid grid-cols-3 gap-4 md:gap-8 w-full max-w-3xl mt-8">
              {[
                { label: "YouTube Subs", value: stats.youtubeSubscribers || 0 },
                { label: "TikTok Followers", value: stats.tiktokFollowers || 0 },
                { label: "Total Views", value: stats.youtubeViews || 0 },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col items-center p-4 bg-card rounded-2xl border border-border">
                  <span className="text-2xl md:text-4xl font-bold text-primary">{value.toLocaleString()}</span>
                  <span className="text-xs md:text-sm text-muted-foreground mt-1 text-center">{label}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* ── Profile Card ── */}
        <motion.div {...fadeUp} transition={{ duration: 0.5 }}>
          <Card className="border-primary/30 bg-card/60 backdrop-blur overflow-hidden">
            <CardContent className="p-8 md:p-10">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl overflow-hidden border-2 border-primary/50 shrink-0">
                  <img src="/speedorage-logo.jpg" alt="Speedorage" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-4 text-center md:text-left">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold">{settings?.profile_name || "Gilbert"}</h2>
                    <p className="text-primary font-semibold text-lg">@{settings?.profile_creator_name || "Speedorage"}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                    <Badge variant="outline" className="border-primary/50 text-primary">
                      <MapPin className="w-3 h-3 mr-1" /> {settings?.profile_country || "Ghana 🇬🇭"}
                    </Badge>
                    <Badge variant="outline" className="border-border">
                      🎮 Content Creator
                    </Badge>
                    <Badge variant="outline" className="border-border">
                      📡 Streamer
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">
                      <span className="text-foreground font-medium">Dream: </span>
                      {settings?.profile_dream || "Become one of the world's biggest streamers"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="text-foreground font-medium">Status: </span>
                      {settings?.profile_status || "Building my journey one step at a time."}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* ── About Me ── */}
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <h2 className="text-2xl md:text-3xl font-bold text-center whitespace-nowrap">
              Meet Gilbert <span className="text-primary">"Speedorage"</span>
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>
          <Card className="bg-card/50 border-border">
            <CardContent className="p-8 md:p-10">
              <p className="text-muted-foreground text-lg leading-relaxed text-center md:text-left">
                {settings?.about_me ||
                  "Hi, I'm Gilbert, also known as Speedorage. I'm an aspiring streamer from Ghana with a dream of entertaining people around the world. Every stream, every video, and every milestone is a step toward that dream. My biggest goal is to one day collaborate and stream with some of the world's biggest creators. This website is where I document my journey—from the very beginning to wherever it leads."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3 justify-center md:justify-start">
                <Link href="/story">
                  <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">Read My Full Story</Button>
                </Link>
                <Link href="/timeline">
                  <Button variant="outline">See The Timeline</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* ── Current Mission ── */}
        {stats?.currentGoalTitle && (
          <motion.div {...fadeUp} transition={{ duration: 0.5 }}>
            <Card className="border-primary bg-card/50 backdrop-blur overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="flex-1 space-y-4 text-center md:text-left">
                    <Badge variant="outline" className="text-primary border-primary">CURRENT MISSION</Badge>
                    <h2 className="text-3xl font-bold">{stats.currentGoalTitle}</h2>
                    <p className="text-muted-foreground text-lg">{stats.currentGoalMessage}</p>
                  </div>
                  <div className="w-full md:w-1/3 flex flex-col items-center space-y-2">
                    <div className="text-4xl font-extrabold text-primary">
                      {Math.round(((stats.currentGoalCurrent || 0) / (stats.currentGoalTarget || 1)) * 100)}%
                    </div>
                    <Progress value={((stats.currentGoalCurrent || 0) / (stats.currentGoalTarget || 1)) * 100} className="w-full h-3" />
                    <div className="flex justify-between w-full text-xs text-muted-foreground">
                      <span>{stats.currentGoalCurrent?.toLocaleString()}</span>
                      <span>{stats.currentGoalTarget?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ── Active Dreams ── */}
        {dreams && dreams.length > 0 && (
          <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="space-y-6">
            <h2 className="text-2xl font-bold">Active Dreams</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...dreams].sort((a, b) => {
                if ((a as any).category === "Collaboration" && (b as any).category !== "Collaboration") return -1;
                if ((a as any).category !== "Collaboration" && (b as any).category === "Collaboration") return 1;
                return 0;
              }).slice(0, 6).map((dream, i) => (
                <motion.div key={dream.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} viewport={{ once: true }}>
                  <Card className="bg-card h-full hover:border-primary/40 transition-colors">
                    <CardContent className="p-5 space-y-3">
                      <h3 className="font-bold">{dream.title}</h3>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Progress</span>
                          <span>{dream.progress}%</span>
                        </div>
                        <Progress value={dream.progress || 0} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            <div className="text-center">
              <Link href="/dreams">
                <Button variant="outline">View All Dreams</Button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* ── Featured Updates ── */}
        {featuredUpdates && featuredUpdates.length > 0 && (
          <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="space-y-6">
            <h2 className="text-2xl font-bold">Featured Updates</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {featuredUpdates.map((update, i) => (
                <motion.div key={update.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                  <Card className="h-full hover:border-primary/50 transition-colors bg-card">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <Badge>{update.category}</Badge>
                        <span className="text-sm text-muted-foreground">{new Date(update.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-xl font-bold">{update.title}</h3>
                      <p className="text-muted-foreground line-clamp-3">{update.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Connect With Me ── */}
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <h2 className="text-2xl md:text-3xl font-bold whitespace-nowrap">Connect With Me</h2>
            <div className="h-px flex-1 bg-border" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {(socialLinks || []).map((link) => {
              const href = link.platform === "email" ? `mailto:${link.url}` : (link.url || "#");
              const isActive = link.url && link.url.trim() !== "";
              return (
                <a
                  key={link.platform}
                  href={isActive ? href : undefined}
                  target={link.platform !== "email" ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={isActive ? "" : "pointer-events-none"}
                >
                  <Card className={`group hover:border-primary/60 transition-all hover:-translate-y-1 bg-card ${isActive ? "cursor-pointer" : "opacity-40 grayscale"}`}>
                    <CardContent className="p-5 flex flex-col items-center gap-3">
                      <div className="text-primary group-hover:scale-110 transition-transform">
                        {PLATFORM_ICONS[link.platform]}
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold">{PLATFORM_LABELS[link.platform]}</p>
                        {link.handle && <p className="text-xs text-muted-foreground">{link.handle}</p>}
                        {!isActive && <p className="text-xs text-muted-foreground italic">Coming soon</p>}
                      </div>
                    </CardContent>
                  </Card>
                </a>
              );
            })}
          </div>
        </motion.div>

        {/* ── CTA ── */}
        <div className="text-center pb-8">
          <Link href="/timeline" className="inline-flex">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 h-14 rounded-full">
              Explore The Full Journey →
            </Button>
          </Link>
        </div>

      </div>
    </Layout>
  );
}
