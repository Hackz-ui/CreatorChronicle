import { Layout } from "@/components/layout/Layout";
import { useListVideos } from "@workspace/api-client-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, PlayCircle } from "lucide-react";
import { SiYoutube, SiTiktok, SiTwitch, SiKick } from "react-icons/si";

const PLATFORMS = ["All", "YouTube", "TikTok", "Instagram", "Twitch", "Kick", "Streams", "Shorts"];

export default function Videos() {
  const [platform, setPlatform] = useState("All");
  const [search, setSearch] = useState("");
  const { data: videos, isLoading } = useListVideos({ 
    platform: platform === "All" ? undefined : platform.toLowerCase(),
    search: search || undefined
  });

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Video Library</h1>
          <p className="text-xl text-muted-foreground">The archives. Watch the journey unfold.</p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search videos..." 
              className="pl-10 bg-card border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex overflow-x-auto pb-2 gap-2 snap-x hide-scrollbar">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors snap-start
                  ${platform === p 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-card text-muted-foreground hover:bg-card/80 border border-border"
                  }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center p-12 text-primary animate-pulse">Loading videos...</div>
        ) : !videos || videos.length === 0 ? (
          <div className="text-center p-12 bg-card rounded-2xl border border-border border-dashed">
            <PlayCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-xl text-muted-foreground font-medium">No videos found.</p>
            <p className="text-sm text-muted-foreground mt-2">Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video, i) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <a href={video.url} target="_blank" rel="noopener noreferrer" className="block h-full group">
                  <Card className="h-full bg-card border-border hover:border-primary/50 transition-all overflow-hidden group-hover:shadow-[0_0_20px_rgba(212,175,55,0.15)]">
                    <div className="aspect-video bg-muted relative overflow-hidden">
                      {video.thumbnail ? (
                        <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-card">
                          <PlayCircle className="w-12 h-12 text-muted-foreground/30" />
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center text-primary-foreground backdrop-blur">
                          <PlayCircle className="w-6 h-6" />
                        </div>
                      </div>
                      
                      {video.duration && (
                        <Badge variant="secondary" className="absolute bottom-2 right-2 bg-black/80 text-white border-0 backdrop-blur">
                          {video.duration}
                        </Badge>
                      )}
                    </div>
                    
                    <CardContent className="p-4">
                      <div className="flex gap-2 items-start mb-2">
                        {video.platform.toLowerCase() === 'youtube' && <SiYoutube className="w-4 h-4 text-red-500 mt-1 shrink-0" />}
                        {video.platform.toLowerCase() === 'tiktok' && <SiTiktok className="w-4 h-4 text-white mt-1 shrink-0" />}
                        {video.platform.toLowerCase() === 'twitch' && <SiTwitch className="w-4 h-4 text-purple-500 mt-1 shrink-0" />}
                        {video.platform.toLowerCase() === 'kick' && <SiKick className="w-4 h-4 text-green-500 mt-1 shrink-0" />}
                        <h3 className="font-bold line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                          {video.title}
                        </h3>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4">
                        <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-semibold border-border/50">
                          {video.category}
                        </Badge>
                        {video.views && (
                          <span>• {(video.views).toLocaleString()} views</span>
                        )}
                        {video.publishedAt && (
                          <span>• {new Date(video.publishedAt).toLocaleDateString()}</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </a>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
