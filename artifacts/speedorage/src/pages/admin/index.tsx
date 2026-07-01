import { Layout } from "@/components/layout/Layout";
import { UserButton, useUser } from "@clerk/react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetStats, useGetStreamStatus, useListUpdates, useListCommunityMessages } from "@workspace/api-client-react";
import { LayoutDashboard, Radio, MessageSquare, Settings, Activity, Users } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useUser();
  const { data: stats } = useGetStats();
  const { data: streamStatus } = useGetStreamStatus();
  const { data: updates } = useListUpdates({ limit: 5 });
  const { data: messages } = useListCommunityMessages();

  const unapprovedMessages = messages?.filter(m => !m.approved) || [];

  return (
    <Layout>
      <div className="min-h-screen bg-background">
        {/* Admin Header */}
        <div className="border-b border-border bg-card">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded">ADMIN</div>
              <h1 className="font-bold text-lg hidden sm:block">Command Center</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Logged in as {user?.primaryEmailAddress?.emailAddress}</span>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>

        <div className="container mx-auto py-8 px-4">
          <Tabs defaultValue="dashboard" className="flex flex-col md:flex-row gap-8">
            <div className="md:w-64 shrink-0">
              <TabsList className="flex flex-col h-auto bg-transparent items-stretch space-y-2">
                <TabsTrigger value="dashboard" className="justify-start data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-3">
                  <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
                </TabsTrigger>
                <TabsTrigger value="content" className="justify-start data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-3">
                  <Activity className="w-4 h-4 mr-2" /> Content Management
                </TabsTrigger>
                <TabsTrigger value="stream" className="justify-start data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-3">
                  <Radio className="w-4 h-4 mr-2" /> Stream Status
                </TabsTrigger>
                <TabsTrigger value="community" className="justify-start data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-3">
                  <Users className="w-4 h-4 mr-2" /> Community
                  {unapprovedMessages.length > 0 && (
                    <span className="ml-auto bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full">
                      {unapprovedMessages.length}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="settings" className="justify-start data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-3">
                  <Settings className="w-4 h-4 mr-2" /> Settings
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1">
              <TabsContent value="dashboard" className="m-0 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                        <Radio className="w-4 h-4" /> Stream Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-2xl font-bold ${streamStatus?.isLive ? 'text-red-500' : ''}`}>
                        {streamStatus?.isLive ? 'LIVE' : 'OFFLINE'}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{streamStatus?.title || "No active stream"}</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground font-medium">YouTube Subs</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats?.youtubeSubscribers?.toLocaleString() || 0}</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground font-medium">Pending Messages</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{unapprovedMessages.length}</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground font-medium">Goal Progress</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-primary">
                        {Math.round(((stats?.currentGoalCurrent || 0) / (stats?.currentGoalTarget || 1)) * 100)}%
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle>Recent Updates</CardTitle>
                      <CardDescription>Latest posts in the updates feed</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {updates?.map(update => (
                          <div key={update.id} className="flex justify-between items-center border-b border-border pb-2 last:border-0">
                            <div>
                              <p className="font-medium text-sm">{update.title}</p>
                              <p className="text-xs text-muted-foreground">{new Date(update.createdAt).toLocaleDateString()}</p>
                            </div>
                            <Button variant="ghost" size="sm">Edit</Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle>Pending Community Messages</CardTitle>
                      <CardDescription>Messages waiting for approval</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {unapprovedMessages.length === 0 ? (
                          <p className="text-sm text-muted-foreground italic">No pending messages.</p>
                        ) : (
                          unapprovedMessages.slice(0, 5).map(msg => (
                            <div key={msg.id} className="p-3 bg-background rounded-lg border border-border">
                              <div className="flex justify-between items-start mb-1">
                                <span className="font-bold text-sm">{msg.name}</span>
                                <span className="text-xs text-muted-foreground capitalize">{msg.type}</span>
                              </div>
                              <p className="text-sm line-clamp-2 text-muted-foreground mb-2">{msg.text}</p>
                              <div className="flex gap-2 justify-end">
                                <Button size="sm" variant="outline" className="h-7 text-xs">Reject</Button>
                                <Button size="sm" className="h-7 text-xs bg-primary text-primary-foreground hover:bg-primary/90">Approve</Button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="content" className="m-0">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle>Content Management</CardTitle>
                    <CardDescription>Manage all dynamic content on the platform</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {["Updates", "Timeline", "Story Chapters", "Dreams", "Achievements", "Videos", "Gallery", "Blog Posts"].map((item) => (
                        <Button key={item} variant="outline" className="h-16 justify-start px-6 bg-background">
                          {item}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="stream" className="m-0">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle>Stream Status Control</CardTitle>
                    <CardDescription>Update your live status globally across the site</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-background">
                      <div>
                        <div className="font-bold">Current Status</div>
                        <div className="text-sm text-muted-foreground">Toggle this to show the LIVE badge everywhere</div>
                      </div>
                      <Button variant={streamStatus?.isLive ? "destructive" : "default"}>
                        {streamStatus?.isLive ? "Go Offline" : "Go Live"}
                      </Button>
                    </div>
                    {/* Placeholder for stream form */}
                    <div className="p-4 border border-border rounded-lg border-dashed">
                      <p className="text-center text-muted-foreground text-sm">Stream details form (Title, Platform, Game) will go here</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="community" className="m-0">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle>Community Moderation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">Manage messages and polls here.</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings" className="m-0">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle>Platform Settings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Manage global stats, current missions, etc.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
