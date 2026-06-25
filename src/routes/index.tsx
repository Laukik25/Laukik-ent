import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, ShieldCheck, Truck, Droplets, Factory, ArrowRight, CheckCircle2 } from "lucide-react";
import heroEngine from "@/assets/hero-engine.jpg";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { SHOP } from "@/data/products";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { cn } from "@/lib/utils"; 

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Laukik Enterprises — Wholesale Valvoline Lubricant Distributor | Bulk Supply" },
      {
        name: "description",
        content:
          "B2B wholesale distributor of premium Valvoline motor oils and lubricants. Bulk supply for workshops, fleets and industry. Call for pricing or request a quote.",
      },
      { property: "og:title", content: "Laukik Enterprises — Wholesale Valvoline Lubricant Distributor" },
      {
        property: "og:description",
        content: "Bulk Valvoline lubricant supply for garages, fleets and industry. Quote on request.",
      },
      { property: "og:image", content: heroEngine },
    ],
  }),
  component: Home,
});

const STATS = [
  { value: "22+", label: "Years of Our Legacy" },
  { value: "160+", label: "Years Valvoline Heritage" },
  { value: "200+", label: "Active Trade Accounts" },
  { value: "#1", label: "Supplier in Ahilyanagar" }, 
];

const FEATURES = [
  { icon: ShieldCheck, title: "Genuine Valvoline", desc: "Authorized distributor — every drum traceable and OEM-approved." },
  { icon: Truck, title: "Bulk Logistics", desc: "Pallet, drum and IBC delivery direct to your bay or depot." },
  { icon: Factory, title: "Trade Pricing", desc: "Volume-based wholesale rates quoted per account — never public." },
  { icon: Droplets, title: "Full Range", desc: "Passenger, heavy-duty diesel, hydraulic and gear oils in stock." },
];

function Home() {
  const [featured, setFeatured] = useState<any[]>([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_in_stock', true)
        .order('created_at', { ascending: false })
        .limit(4);

      if (data) {
        // 👇 THIS IS THE DATA MAPPING LOGIC I UPDATED FOR YOU 👇
        // It tells the app to grab the new "application" and "benefit" columns from Supabase
        const formattedProducts = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          viscosity: p.viscosity || "",
          line: p.category || "",
          formulation: p.category || "",
          application: p.application || "", // Grabs the application column
          benefit: p.benefit || "",         // Grabs the benefit column
          description: p.description || "", 
          image: p.image_url?.startsWith('http') ? p.image_url : `https://ynwvhsbarkdcfeqazlkl.supabase.co/storage/v1/object/public/product-images/${p.image_url}`, 
          sizes: p.sizes || [],
        }));
        setFeatured(formattedProducts);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-hero dark:bg-none dark:bg-background text-navy-foreground dark:text-foreground">
          <img
            src={heroEngine}
            alt="Motor oil poured into an engine"
            width={1600}
            height={1000}
            className="absolute inset-0 h-full w-full object-cover opacity-35 dark:opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent dark:from-background dark:via-background/90 dark:to-transparent" />
          
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/20 bg-navy-foreground/5 px-3 py-1 text-xs font-600 uppercase tracking-wider backdrop-blur dark:border-white/10 dark:bg-white/5">
                <span className="h-2 w-2 rounded-full bg-accent" /> Authorized Wholesale Distributor
              </span>
              <h1 className="mt-5 max-w-2xl font-display text-4xl font-700 leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
                Premium Valvoline lubricants.{" "}
                <span className="text-accent">Bulk supply</span> for the trade.
              </h1>
              <p className="mt-5 max-w-xl text-base text-navy-foreground/75 sm:text-lg dark:text-muted-foreground">
                We supply garages, fleets and industrial operators with genuine Valvoline oils by the
                case and drums. No carts, no public pricing, just a fast quote and reliable delivery.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="hero" size="xl">
                  <a href={SHOP.phoneHref}>
                    <Phone className="h-5 w-5" /> Call for Bulk Pricing
                  </a>
                </Button>
                <Button asChild variant="outlineLight" size="xl" className="dark:border-white/20 dark:text-foreground dark:hover:bg-white/5">
                  <Link to="/products">
                    Browse Catalog <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-navy-foreground/70 dark:text-muted-foreground">
                {["Trusted OEM Partners", "Trade accounts welcome", "Fast quote turnaround"].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-accent" /> {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="relative border-t border-navy-foreground/10 bg-navy/40 backdrop-blur dark:bg-background/80 dark:border-white/5">
            <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 md:grid-cols-4">
              {STATS.map((s, index) => (
                <div 
                  key={s.label} 
                  className={cn(
                    "px-3 py-6 text-center sm:px-6 border-navy-foreground/10 dark:border-white/5",
                    index === 0 && "border-b border-r md:border-b-0",
                    index === 1 && "border-b md:border-b-0 md:border-r",
                    index === 2 && "border-r",
                    index === 3 && ""
                  )}
                >
                  <div className="font-display text-2xl font-700 text-accent sm:text-3xl">{s.value}</div>
                  <div className="mt-1 text-xs text-navy-foreground/70 sm:text-sm dark:text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-border bg-card p-6 shadow-card transition-colors hover:border-primary/40 dark:bg-gradient-to-b dark:from-white/[0.03] dark:to-transparent dark:border-white/[0.05]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-secondary text-primary">
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-600 text-navy">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 md:pb-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-600 uppercase tracking-wider text-accent">From the catalog</p>
              <h2 className="mt-1 font-display text-3xl font-700 text-navy">Best sellers for the trade</h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/products">View full catalog <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
          <div className="overflow-hidden rounded-2xl bg-gradient-navy px-6 py-12 text-center text-navy-foreground shadow-elevated sm:px-12 sm:py-16 dark:bg-none dark:bg-card dark:border dark:border-white/5 dark:shadow-[0_8px_30px_rgb(0,0,0,0.8)]">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-700 sm:text-4xl dark:text-foreground">
              Ready to set up a wholesale account?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-navy-foreground/75 dark:text-muted-foreground">
              Tell us your volumes and we'll come back with trade pricing within one business day.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild variant="hero" size="xl">
                <a href={SHOP.phoneHref}><Phone className="h-5 w-5" /> {SHOP.phone}</a>
              </Button>
              <Button asChild variant="outlineLight" size="xl" className="dark:border-white/20 dark:text-foreground dark:hover:bg-white/5">
                <Link to="/contact">Request a Quote</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}