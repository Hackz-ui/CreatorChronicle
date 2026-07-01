import { Layout } from "@/components/layout/Layout";
import { useGetStreamStatus } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Stream() {
  const { data: status } = useGetStreamStatus();

  return (
    <Layout>
      <div className="container max-w-4xl mx-auto py-12 px-4 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight mb-12">Live Stream</h1>
        
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-12 flex flex-col items-center justify-center space-y-6">
            <div className={`w-32 h-32 rounded-full flex items-center justify-center text-4xl shadow-xl ${status?.isLive ? 'bg-red-500/20 text-red-500 animate-pulse border-2 border-red-500' : 'bg-muted text-muted-foreground border-2 border-border'}`}>
              {status?.isLive ? 'LIVE' : 'OFFLINE'}
            </div>
            
            {status?.isLive ? (
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">{status.title || "Live Now"}</h2>
                <div className="flex gap-4 justify-center text-muted-foreground">
                  <span>{status.platform}</span>
                  <span>{status.game}</span>
                  <span>{status.viewerCount} viewers</span>
                </div>
              </div>
            ) : (
              <p className="text-xl text-muted-foreground">Currently off stream. Check back later.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
