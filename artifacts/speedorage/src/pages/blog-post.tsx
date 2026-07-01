import { Layout } from "@/components/layout/Layout";
import { useGetBlogPost } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar } from "lucide-react";
import { getGetBlogPostQueryKey } from "@workspace/api-client-react";

export default function BlogPost() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  
  const { data: post, isLoading } = useGetBlogPost(id, {
    query: {
      enabled: !!id,
      queryKey: getGetBlogPostQueryKey(id)
    }
  });

  return (
    <Layout>
      <div className="container max-w-4xl mx-auto py-12 px-4">
        <Link href="/blog" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Journal
        </Link>

        {isLoading ? (
          <div className="text-center p-12 text-primary animate-pulse">Loading entry...</div>
        ) : !post ? (
          <div className="text-center p-12 bg-card rounded-2xl border border-border border-dashed">
            <p className="text-xl text-muted-foreground font-medium">Entry not found.</p>
          </div>
        ) : (
          <motion.article 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <header className="space-y-6 text-center">
              <div className="flex flex-wrap justify-center gap-2 mb-4">
                {post.tags?.map(tag => (
                  <Badge key={tag} variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{tag}</Badge>
                ))}
              </div>
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">{post.title}</h1>
              <div className="flex items-center justify-center gap-3 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </header>

            {post.coverImage && (
              <div className="aspect-video w-full bg-muted rounded-2xl overflow-hidden my-12 border border-border">
                <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="prose prose-invert prose-lg max-w-none prose-p:leading-relaxed prose-headings:text-foreground prose-a:text-primary">
              {post.content.split('\n').map((paragraph, idx) => (
                paragraph.trim() ? <p key={idx}>{paragraph}</p> : <br key={idx} />
              ))}
            </div>
          </motion.article>
        )}
      </div>
    </Layout>
  );
}
