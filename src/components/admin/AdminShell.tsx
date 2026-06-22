import { useState, useEffect, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Inbox, Package, Droplets, Menu, X, ArrowUpRight, LogOut, Lock, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { ThemeToggle } from "@/components/ThemeToggle"; // <-- NEW: Imported the toggle!

const NAV = [
  { label: "Lead Inbox", icon: Inbox, to: "/admin" as const },
  { label: "Product Catalog Manager", icon: Package, to: "/admin/catalog" as const },
  { label: "Settings", icon: Settings, to: "/admin/settings" as const },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Auth State
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Check if user is logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Handle logging in
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginError("Invalid email or password.");
  };

  // Handle logging out
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <p className="text-muted-foreground animate-pulse">Loading secure portal...</p>
      </div>
    );
  }

  // LOGIN WALL
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-elevated">
          <div className="mb-8 flex flex-col items-center text-center">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent">
              <Lock className="h-6 w-6" />
            </span>
            <h1 className="font-display text-2xl font-700 text-navy">Admin Access</h1>
            <p className="mt-2 text-sm text-muted-foreground">Log in to manage leads and inventory.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm font-medium text-destructive text-center">
                {loginError}
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-navy">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-navy">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>
            <button
              type="submit"
              className="mt-4 flex w-full items-center justify-center rounded-md bg-accent px-4 py-2.5 text-sm font-600 text-white hover:bg-accent/90 transition-colors"
            >
              Log In
            </button>
          </form>
          <div className="mt-6 text-center flex flex-col gap-3 items-center">
            <Link to="/" className="text-sm text-muted-foreground hover:text-navy transition-colors">
              ← Back to public site
            </Link>
            {/* Added a toggle to the login screen so he can switch themes before logging in! */}
            <ThemeToggle /> 
          </div>
        </div>
      </div>
    );
  }

  const Sidebar = () => (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
        <span className="grid h-8 w-8 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
          <Droplets className="h-4 w-4" />
        </span>
        <span className="font-display text-lg font-700 tracking-wide">Laukik Ent. Admin</span>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {NAV.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-card"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )}
            >
              <item.icon className="h-4.5 w-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/"
          className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          View public site <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/40 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <div className="fixed inset-y-0 w-[260px]">
          <Sidebar />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 shadow-elevated">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute -right-12 top-4 grid h-9 w-9 place-items-center rounded-md bg-card text-foreground shadow-card"
            >
              <X className="h-5 w-5" />
            </button>
            <Sidebar />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-md border border-border lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-700 text-navy sm:text-xl">{title}</h1>
            {subtitle && <p className="hidden text-xs text-muted-foreground sm:block">{subtitle}</p>}
          </div>
          <div className="ml-auto flex items-center gap-3">
            {actions}
            
            {/* NEW: THE THEME TOGGLE (Inside the Admin Dashboard) */}
            <ThemeToggle />

            <button
              onClick={handleLogout}
              title="Log out"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 space-y-6 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}