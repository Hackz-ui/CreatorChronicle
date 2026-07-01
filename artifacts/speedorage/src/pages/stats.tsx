import { Layout } from "@/components/layout/Layout";
import { useGetStats, useGetStreamStatus } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Youtube, Instagram, Twitch, MapPin } from "lucide-react";
import { SiTiktok } from "react-icons/si";
import { Progress } from "@/components/ui/progress";

export default function Stats() {
  const { data: stats, isLoading } = useGetStats();

  if (isLoading) {
    return <Layout><div className="flex h-screen items-center justify-center text-primary animate-pulse">Loading stats...</div></Layout>;
  }

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">The Numbers</h1>
          <p className="text-xl text-muted-foreground">Data doesn't lie. Tracking the growth in real-time.</p>
        </motion.div>

        {stats && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                <Card className="bg-card border-border overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Youtube className="w-24 h-24" />
                  </div>
                  <CardContent className="p-6 relative z-10">
                    <div className="text-muted-foreground font-medium mb-2 flex items-center gap-2">
                      <Youtube className="w-5 h-5 text-red-500" /> YouTube
                    </div>
                    <div className="text-4xl font-black">{stats.youtubeSubscribers?.toLocaleString() || 0}</div>
                    <div className="text-sm text-muted-foreground mt-2">Subscribers</div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                <Card className="bg-card border-border overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <SiTiktok className="w-24 h-24" />
                  </div>
                  <CardContent className="p-6 relative z-10">
                    <div className="text-muted-foreground font-medium mb-2 flex items-center gap-2">
                      <SiTiktok className="w-5 h-5 text-white" /> TikTok
                    </div>
                    <div className="text-4xl font-black">{stats.tiktokFollowers?.toLocaleString() || 0}</div>
                    <div className="text-sm text-muted-foreground mt-2">Followers</div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
                <Card className="bg-card border-border overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Instagram className="w-24 h-24" />
                  </div>
                  <CardContent className="p-6 relative z-10">
                    <div className="text-muted-foreground font-medium mb-2 flex items-center gap-2">
                      <Instagram className="w-5 h-5 text-pink-500" /> Instagram
                    </div>
                    <div className="text-4xl font-black">{stats.instagramFollowers?.toLocaleString() || 0}</div>
                    <div className="text-sm text-muted-foreground mt-2">Followers</div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
                <Card className="bg-card border-border overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <MapPin className="w-24 h-24" />
                  </div>
                  <CardContent className="p-6 relative z-10">
                    <div className="text-muted-foreground font-medium mb-2 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-primary" /> Global Reach
                    </div>
                    <div className="text-4xl font-black text-primary">{stats.countriesReached || 0}</div>
                    <div className="text-sm text-muted-foreground mt-2">Countries Reached</div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <Card className="bg-card border-primary/50">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold mb-6 text-primary">Current Milestone</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <div>
                        <div className="text-xl font-bold">{stats.currentGoalTitle}</div>
                        <div className="text-muted-foreground">{stats.currentGoalMessage}</div>
                      </div>
                      <div className="text-3xl font-black">
                        {Math.round(((stats.currentGoalCurrent || 0) / (stats.currentGoalTarget || 1)) * 100)}%
                      </div>
                    </div>
                    <Progress value={((stats.currentGoalCurrent || 0) / (stats.currentGoalTarget || 1)) * 100} className="h-4" />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{stats.currentGoalCurrent?.toLocaleString()}</span>
                      <span>{stats.currentGoalTarget?.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}
      </div>
    </Layout>
  );
}
