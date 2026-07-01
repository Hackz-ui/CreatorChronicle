import { Layout } from "@/components/layout/Layout";
import { useListStoryChapters } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Story() {
  const { data: chapters, isLoading } = useListStoryChapters();
  const [activeChapterId, setActiveChapterId] = useState<number | null>(null);

  const displayChapters = chapters?.sort((a, b) => a.order - b.order) || [];
  const activeChapter = displayChapters.find(c => c.id === activeChapterId) || displayChapters[0];

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-12 px-4 h-[calc(100vh-8rem)]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Story</h1>
          <p className="text-muted-foreground">The truth behind the numbers.</p>
        </motion.div>

        {isLoading ? (
          <div className="text-center text-primary animate-pulse">Loading story...</div>
        ) : displayChapters.length === 0 ? (
          <div className="text-center text-muted-foreground">The story is still being written...</div>
        ) : (
          <div className="flex flex-col md:flex-row gap-8 h-full">
            <div className="md:w-1/4">
              <ScrollArea className="h-full pr-4">
                <div className="space-y-2">
                  {displayChapters.map((chapter) => (
                    <button
                      key={chapter.id}
                      onClick={() => setActiveChapterId(chapter.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl transition-all ${
                        activeChapter?.id === chapter.id 
                          ? "bg-primary text-primary-foreground font-bold" 
                          : "hover:bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {chapter.title}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>
            
            <div className="md:w-3/4 bg-card rounded-2xl border border-border p-8 md:p-12 overflow-y-auto">
              {activeChapter && (
                <motion.div
                  key={activeChapter.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="prose prose-invert max-w-none"
                >
                  <h2 className="text-3xl font-extrabold text-foreground mb-6">{activeChapter.title}</h2>
                  {activeChapter.summary && (
                    <p className="text-xl text-primary font-medium italic mb-8">{activeChapter.summary}</p>
                  )}
                  <div className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {activeChapter.content}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
