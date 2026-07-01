import { Layout } from "@/components/layout/Layout";
import { useListAchievements } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy } from "lucide-react";

export default function Achievements() {
  const { data: achievements, isLoading } = useListAchievements();

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 flex items-center justify-center gap-4">
            <Trophy className="w-10 h-10 text-primary" /> Trophy Wall
          </h1>
          <p className="text-xl text-muted-foreground">The milestones that define the journey.</p>
        </motion.div>

        {isLoading ? (
          <div className="text-center text-primary animate-pulse">Loading achievements...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements?.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full bg-card border-border hover:border-primary/50 transition-colors">
                  <CardContent className="p-6 flex flex-col h-full">
                    {achievement.image ? (
                      <div className="w-full h-48 bg-muted rounded-xl mb-6 overflow-hidden">
                        <img src={achievement.image} alt={achievement.title} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                        <Trophy className="w-8 h-8 text-primary" />
                      </div>
                    )}
                    
                    <div className="text-xs font-bold tracking-wider text-primary mb-2 uppercase">
                      {achievement.platform}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{achievement.title}</h3>
                    <p className="text-muted-foreground text-sm flex-1 mb-4">
                      {achievement.description}
                    </p>
                    <div className="text-xs text-muted-foreground mt-auto pt-4 border-t border-border">
                      Achieved: {new Date(achievement.achievedDate).toLocaleDateString()}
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
