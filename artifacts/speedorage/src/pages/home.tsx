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
  useListAchievements 
} from "@workspace/api-client-react";
import { Youtube, Instagram, Twitch, Facebook, MapPin } from "lucide-react";
import { SiTiktok, SiKick } from "react-icons/si";

export default function Home() {
  const recordVisit = useRecordVisit();
  
  useEffect(() => {
    recordVisit.mutate({});
  }, []);

  const { data: streamStatus } = useGetStreamStatus();
  const { data: stats } = useGetStats();
  const { data: featuredUpdates } = useGetFeaturedUpdates();
  const { data: dreams } = useListDreams({ status: "active" });
  const { data: achievements } = useListAchievements({});

  return (
    <Layout>
      <div className="container px-4 py-12 md:py-24 mx-auto max-w-6xl">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center space-y-8"
        >
          <div className="relative">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-primary p-1">
              <div className="w-full h-full rounded-full bg-card overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400" 
                  alt="Gilbert" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            {streamStatus?.isLive && (
              <Badge className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-500 text-white animate-pulse">
                LIVE
              </Badge>
            )}
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight">
              SPEEDORAGE <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-yellow-600">(GILBERT)</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground italic">
              "The Journey Has Begun"
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Button variant="outline" size="icon" className="rounded-full bg-card hover:bg-primary/20 hover:text-primary hover:border-primary">
              <Youtube className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full bg-card hover:bg-primary/20 hover:text-primary hover:border-primary">
              <SiTiktok className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full bg-card hover:bg-primary/20 hover:text-primary hover:border-primary">
              <Instagram className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full bg-card hover:bg-primary/20 hover:text-primary hover:border-primary">
              <Twitch className="w-5 h-5" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full bg-card hover:bg-primary/20 hover:text-primary hover:border-primary">
              <SiKick className="w-5 h-5" />
            </Button>
          </div>

          {stats && (
            <div className="grid grid-cols-3 gap-4 md:gap-8 w-full max-w-3xl mt-8">
              <div className="flex flex-col items-center p-4 bg-card rounded-2xl border border-border">
                <span className="text-2xl md:text-4xl font-bold text-primary">{stats.youtubeSubscribers?.toLocaleString() || 0}</span>
                <span className="text-xs md:text-sm text-muted-foreground mt-1">YouTube Subs</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-card rounded-2xl border border-border">
                <span className="text-2xl md:text-4xl font-bold text-primary">{stats.tiktokFollowers?.toLocaleString() || 0}</span>
                <span className="text-xs md:text-sm text-muted-foreground mt-1">TikTok Followers</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-card rounded-2xl border border-border">
                <span className="text-2xl md:text-4xl font-bold text-primary">{(stats.youtubeViews || 0).toLocaleString()}</span>
                <span className="text-xs md:text-sm text-muted-foreground mt-1">Total Views</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Current Mission */}
        {stats?.currentGoalTitle && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-24"
          >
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

        {/* Featured Updates */}
        {featuredUpdates && featuredUpdates.length > 0 && (
          <div className="mt-24 space-y-8">
            <h2 className="text-2xl font-bold tracking-tight">Featured Updates</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {featuredUpdates.map((update, i) => (
                <motion.div
                  key={update.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full hover:border-primary/50 transition-colors bg-card">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <Badge>{update.category}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(update.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold">{update.title}</h3>
                      <p className="text-muted-foreground line-clamp-3">{update.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Explore Journey CTA */}
        <div className="mt-24 text-center">
          <Link href="/timeline" className="inline-flex">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 h-14 rounded-full">
              Explore The Full Journey
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
