import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, Droplets } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SHOP } from "@/data/products";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Catalog" },
  { to: "/contact", label: "Request Quote" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-gradient-navy text-navy-foreground shadow-card">
            <Droplets className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-700 tracking-wide text-navy">Laukik Enterprises</span>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Wholesale Lubricants
            </span>
          </span>
        </Link>

        {/* DESKTOP NAV LINKS */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-primary",
                pathname === item.to ? "text-primary" : "text-muted-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* DESKTOP ACTIONS (Toggle + Button) */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Button asChild variant="accent" size="sm">
            <a href={SHOP.phoneHref}>Call Sales</a>
          </Button>
        </div>

        {/* MOBILE ACTIONS (Toggle + Hamburger Menu) */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            className="grid h-10 w-10 place-items-center rounded-md border border-border bg-background"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE DROPDOWN MENU */}
      {open && (
        <div className="border-t border-border bg-background md:hidden shadow-elevated pb-2">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  pathname === item.to ? "bg-secondary text-primary" : "text-foreground hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            ))}
            <Button asChild variant="accent" className="mt-2 h-11">
              <a href={SHOP.phoneHref}>Call Sales — {SHOP.phone}</a>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}