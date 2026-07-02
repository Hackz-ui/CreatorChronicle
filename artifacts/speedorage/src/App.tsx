import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, SignIn, useAuth } from "@clerk/react";

import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Timeline from "@/pages/timeline";
import Story from "@/pages/story";
import Dreams from "@/pages/dreams";
import Achievements from "@/pages/achievements";
import Videos from "@/pages/videos";
import Gallery from "@/pages/gallery";
import Updates from "@/pages/updates";
import Blog from "@/pages/blog";
import BlogPost from "@/pages/blog-post";
import Community from "@/pages/community";
import Stream from "@/pages/stream";
import Stats from "@/pages/stats";
import Contact from "@/pages/contact";
import AdminDashboard from "@/pages/admin/index";

import { Layout } from "@/components/layout/Layout";

const queryClient = new QueryClient();

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "";
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

function SignInPage() {
  return (
    <Layout>
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
        <SignIn routing="path" path={`${basePath}/admin/sign-in`} />
      </div>
    </Layout>
  );
}

function AdminRoute() {
  const { isLoaded, isSignedIn } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      setLocation("/admin/sign-in");
    }
  }, [isLoaded, isSignedIn]);

  if (!isLoaded) return <Layout><div className="flex items-center justify-center p-8 text-muted-foreground">Loading...</div></Layout>;
  if (!isSignedIn) return null;

  return <AdminDashboard />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/timeline" component={Timeline} />
      <Route path="/story" component={Story} />
      <Route path="/dreams" component={Dreams} />
      <Route path="/achievements" component={Achievements} />
      <Route path="/videos" component={Videos} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/updates" component={Updates} />
      <Route path="/blog" component={Blog} />
      <Route path="/community" component={Community} />
      <Route path="/stream" component={Stream} />
      <Route path="/stats" component={Stats} />
      <Route path="/contact" component={Contact} />
      
      <Route path="/admin" component={AdminRoute} />
      <Route path="/admin/sign-in/*?" component={SignInPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={{
        variables: { colorPrimary: "hsl(45 65% 52%)", colorBackground: "#111111", colorText: "#ffffff" }
      }}
      signInUrl={`${basePath}/admin/sign-in`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={basePath}>
            <div className="dark">
              <Router />
            </div>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
