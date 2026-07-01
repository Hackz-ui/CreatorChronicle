import { Layout } from "@/components/layout/Layout";
import { useListDreams } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function Dreams() {
  const { data: dreams, isLoading } = useListDreams();

  return (
    <Layout>
      <div className="container max-w-5xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Dream Tracker</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manifesting reality. Track the impossible until it becomes inevitable.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center text-primary animate-pulse">Loading dreams...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dreams?.map((dream, index) => (
              <motion.div
                key={dream.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`h-full border-border bg-card overflow-hidden ${dream.status === 'completed' ? 'border-primary shadow-[0_0_15px_rgba(212,175,55,0.15)]' : ''}`}>
                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <Badge variant={dream.status === 'completed' ? 'default' : 'secondary'} className={dream.status === 'completed' ? 'bg-primary text-primary-foreground' : ''}>
                        {dream.status.toUpperCase()}
                      </Badge>
                      {dream.completedDate && (
                        <span className="text-sm text-primary font-bold">
                          Achieved: {new Date(dream.completedDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    
                    <h3 className={`text-2xl font-bold mb-3 ${dream.status === 'completed' ? 'text-primary' : ''}`}>
                      {dream.title}
                    </h3>
                    <p className="text-muted-foreground mb-6 line-clamp-3">
                      {dream.description}
                    </p>
                    
                    <div className="space-y-2 mt-auto">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-bold">{dream.progress}%</span>
                      </div>
                      <Progress value={dream.progress} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
