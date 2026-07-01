import { Layout } from "@/components/layout/Layout";
import { useListBlogPosts } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Calendar, ArrowRight } from "lucide-react";

export default function Blog() {
  const { data: posts, isLoading } = useListBlogPosts();

  const featuredPost = posts?.find(p => p.published) || posts?.[0];
  const regularPosts = posts?.filter(p => p.id !== featuredPost?.id && p.published) || [];

  return (
    <Layout>
      <div className="container max-w-6xl mx-auto py-12 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">The Journal</h1>
          <p className="text-xl text-muted-foreground">Thoughts, strategies, and reflections along the way.</p>
        </motion.div>

        {isLoading ? (
          <div className="text-center p-12 text-primary animate-pulse">Loading posts...</div>
        ) : !posts || posts.length === 0 ? (
          <div className="text-center p-12 bg-card rounded-2xl border border-border border-dashed">
            <p className="text-xl text-muted-foreground font-medium">No journal entries yet.</p>
            <p className="text-sm text-muted-foreground mt-2">Check back later.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {featuredPost && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Link href={`/blog/${featuredPost.id}`}>
                  <div className="group cursor-pointer relative rounded-3xl overflow-hidden border border-border bg-card hover:border-primary/50 transition-colors">
                    <div className="grid md:grid-cols-2 gap-0">
                      <div className="aspect-video md:aspect-auto bg-muted relative overflow-hidden">
                        {featuredPost.coverImage ? (
                          <img src={featuredPost.coverImage} alt={featuredPost.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        ) : (
                          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-bold opacity-50 text-4xl">SPEEDORAGE</span>
                          </div>
                        )}
                      </div>
                      <div className="p-8 md:p-12 flex flex-col justify-center">
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                          <Calendar className="w-4 h-4" />
                          {new Date(featuredPost.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        <h2 className="text-3xl md:text-4xl font-extrabold mb-4 group-hover:text-primary transition-colors">
                          {featuredPost.title}
                        </h2>
                        <p className="text-muted-foreground text-lg mb-8 line-clamp-3">
                          {featuredPost.excerpt || featuredPost.content.substring(0, 150) + "..."}
                        </p>
                        <div className="flex items-center gap-2 text-primary font-bold mt-auto group-hover:translate-x-2 transition-transform">
                          Read Full Entry <ArrowRight className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )}

            {regularPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {regularPosts.map((post, i) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link href={`/blog/${post.id}`}>
                      <Card className="h-full bg-card border-border hover:border-primary/50 transition-colors group cursor-pointer flex flex-col">
                        {post.coverImage && (
                          <div className="aspect-video bg-muted overflow-hidden rounded-t-xl">
                            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          </div>
                        )}
                        <CardContent className="p-6 flex flex-col flex-1">
                          <div className="flex flex-wrap gap-2 mb-4">
                            {post.tags?.map(tag => (
                              <Badge key={tag} variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{tag}</Badge>
                            ))}
                          </div>
                          <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
                            {post.excerpt || post.content.substring(0, 100) + "..."}
                          </p>
                          <div className="text-xs text-muted-foreground mt-auto flex items-center justify-between">
                            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                            <span className="group-hover:text-primary transition-colors font-medium">Read more</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
