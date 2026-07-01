import { Layout } from "@/components/layout/Layout";
import { useListUpdates, useLikeUpdate, getListUpdatesQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MessageSquare, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Updates() {
  const { data: updates, isLoading } = useListUpdates();
  const likeUpdate = useLikeUpdate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleLike = (id: number) => {
    likeUpdate.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUpdatesQueryKey() });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not like update",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <Layout>
      <div className="container max-w-3xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Updates</h1>
          <p className="text-muted-foreground">Direct feed from the journey.</p>
        </motion.div>

        {isLoading ? (
          <div className="text-center text-primary animate-pulse">Loading feed...</div>
        ) : (
          <div className="space-y-8">
            {updates?.map((update, index) => (
              <motion.div
                key={update.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-card border-border overflow-hidden">
                  <CardContent className="p-0">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                          G
                        </div>
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            SPEEDORAGE
                            {update.pinned && <Badge variant="secondary" className="text-[10px] h-4">Pinned</Badge>}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(update.createdAt).toLocaleDateString()} • {update.category || 'General'}
                          </div>
                        </div>
                      </div>
                      
                      <h3 className="text-xl font-bold mb-2">{update.title}</h3>
                      <p className="text-muted-foreground whitespace-pre-wrap mb-4">
                        {update.description}
                      </p>
                    </div>
                    
                    {update.images && update.images.length > 0 && (
                      <div className="w-full bg-muted">
                        <img src={update.images[0]} alt="" className="w-full max-h-[500px] object-cover" />
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="p-4 border-t border-border flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                      onClick={() => handleLike(update.id)}
                      disabled={likeUpdate.isPending}
                    >
                      <Heart className={`w-4 h-4 mr-2 ${update.likes ? 'fill-primary text-primary' : ''}`} /> {update.likes || 0}
                    </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary hover:bg-primary/10">
                      <MessageSquare className="w-4 h-4 mr-2" /> Comment
                    </Button>
                    <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground hover:text-primary hover:bg-primary/10">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
