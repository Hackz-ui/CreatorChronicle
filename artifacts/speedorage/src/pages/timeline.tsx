import { Layout } from "@/components/layout/Layout";
import { useListTimelineEvents } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function Timeline() {
  const { data: events, isLoading } = useListTimelineEvents();

  return (
    <Layout>
      <div className="container max-w-4xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">The Journey</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Every step, every milestone, every setback. This is how it all happened.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center p-12">
            <span className="text-primary animate-pulse">Loading timeline...</span>
          </div>
        ) : (
          <div className="relative border-l border-border ml-4 md:ml-8 space-y-12">
            {events?.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative pl-8 md:pl-12"
              >
                <div className="absolute w-4 h-4 bg-primary rounded-full -left-[9px] top-6 border-4 border-background" />
                
                <Card className="bg-card hover:border-primary/50 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="text-2xl font-bold text-primary">
                        {new Date(event.date).getFullYear()}
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                      <Badge variant="outline">{event.category}</Badge>
                      {event.location && (
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          📍 {event.location}
                        </span>
                      )}
                    </div>
                    <h3 className="text-2xl font-bold mb-3">{event.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {event.description}
                    </p>
                    {/* Media placeholders would go here */}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            {(!events || events.length === 0) && (
              <div className="pl-8 text-muted-foreground italic">No events recorded yet.</div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
