import { Link, useLocation } from "wouter";
import { Home, Clock, MessageSquare, Users, MoreHorizontal } from "lucide-react";

export function BottomNav() {
  const [location] = useLocation();

  const tabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/timeline", label: "Timeline", icon: Clock },
    { href: "/updates", label: "Updates", icon: MessageSquare },
    { href: "/community", label: "Community", icon: Users },
    { href: "/menu", label: "More", icon: MoreHorizontal },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur pb-safe">
      <nav className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? "text-primary" : "text-muted-foreground"}`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
