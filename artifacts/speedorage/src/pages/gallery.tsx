import { Layout } from "@/components/layout/Layout";
import { useListGalleryItems } from "@workspace/api-client-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Image as ImageIcon, Video, X } from "lucide-react";

const CATEGORIES = ["All", "Photos", "Videos", "Behind the Scenes", "Travel", "Streaming Setup", "Fans", "Events"];

export default function Gallery() {
  const [category, setCategory] = useState("All");
  const { data: items, isLoading } = useListGalleryItems({
    category: category === "All" ? undefined : category
  });
  
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  return (
    <Layout>
      <div className="container max-w-7xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Gallery</h1>
          <p className="text-xl text-muted-foreground">Captured moments from the journey.</p>
        </motion.div>

        <div className="flex overflow-x-auto pb-6 mb-4 gap-2 snap-x hide-scrollbar">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors snap-start
                ${category === c 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-card text-muted-foreground hover:bg-card/80 border border-border"
                }`}
            >
              {c}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="text-center p-12 text-primary animate-pulse">Loading gallery...</div>
        ) : !items || items.length === 0 ? (
          <div className="text-center p-12 bg-card rounded-2xl border border-border border-dashed">
            <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-xl text-muted-foreground font-medium">No items found.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="break-inside-avoid"
              >
                <div 
                  className="relative group cursor-pointer overflow-hidden rounded-xl bg-card border border-border hover:border-primary/50 transition-colors"
                  onClick={() => setSelectedItem(item)}
                >
                  {item.type === 'video' ? (
                    <div className="relative aspect-[3/4] bg-muted flex items-center justify-center">
                      <Video className="w-12 h-12 text-muted-foreground/30 absolute" />
                      <video src={item.url} className="w-full h-full object-cover" muted loop playsInline onMouseEnter={e => (e.target as HTMLVideoElement).play()} onMouseLeave={e => {const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0;}} />
                    </div>
                  ) : (
                    <img src={item.url} alt={item.caption || "Gallery image"} className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  )}
                  
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <span className="text-xs font-bold text-primary uppercase tracking-wider mb-1">{item.category}</span>
                    {item.caption && (
                      <p className="text-white text-sm line-clamp-2">{item.caption}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur flex items-center justify-center p-4 md:p-8"
            onClick={() => setSelectedItem(null)}
          >
            <button 
              className="absolute top-4 right-4 p-2 bg-card rounded-full text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              onClick={() => setSelectedItem(null)}
            >
              <X className="w-6 h-6" />
            </button>
            
            <div 
              className="relative max-w-5xl w-full max-h-[90vh] flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex-1 min-h-0 bg-black/50 rounded-t-xl overflow-hidden flex items-center justify-center">
                {selectedItem.type === 'video' ? (
                  <video src={selectedItem.url} controls autoPlay className="max-w-full max-h-full object-contain" />
                ) : (
                  <img src={selectedItem.url} alt={selectedItem.caption || ""} className="max-w-full max-h-[80vh] object-contain" />
                )}
              </div>
              
              {(selectedItem.caption || selectedItem.category) && (
                <div className="bg-card border border-border border-t-0 rounded-b-xl p-6">
                  <span className="text-primary text-xs font-bold uppercase tracking-wider block mb-2">{selectedItem.category}</span>
                  {selectedItem.caption && <p className="text-lg">{selectedItem.caption}</p>}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
