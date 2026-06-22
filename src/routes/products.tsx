import { useMemo, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { createFileRoute } from "@tanstack/react-router";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  VISCOSITIES,
  FORMULATIONS,
  APPLICATIONS,
  type Formulation,
  type Application,
} from "@/data/products";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Product Catalog — Wholesale Valvoline Oils | Laukik Enterprises" },
      {
        name: "description",
        content:
          "Browse our wholesale lubricant catalog. Filter by viscosity, formulation and application. Bulk packaging from 1L to 210L drums. Call or request a quote.",
      },
      { property: "og:title", content: "Wholesale Valvoline Catalog — Laukik Enterprises" },
      { property: "og:description", content: "Filter by viscosity, formulation and application. Quote on request." },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const [liveProducts, setLiveProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPublicCatalog = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_in_stock', true)
        .order('created_at', { ascending: false });

      if (data) {
        const formattedProducts = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          viscosity: p.viscosity || "",
          line: p.category || "",
          formulation: p.category || "",
          application: p.category || "",
          image: p.image_url?.startsWith('http') ? p.image_url : `https://ynwvhsbarkdcfeqazlkl.supabase.co/storage/v1/object/public/product-images/${p.image_url}`, 
          sizes: p.sizes || [],
        }));
        setLiveProducts(formattedProducts);
      }
      setIsLoading(false); 
    };

    fetchPublicCatalog();
  }, []);

  const [viscosity, setViscosity] = useState<string[]>([]);
  const [formulation, setFormulation] = useState<string[]>([]);
  const [application, setApplication] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [mobileFilters, setMobileFilters] = useState(false);

  const toggle = <T,>(value: T, list: T[], setList: (v: T[]) => void) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const clearAll = () => {
    setViscosity([]);
    setFormulation([]);
    setApplication([]);
    setSearch("");
  };

  const filtered = useMemo(() => {
    return liveProducts.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.line.toLowerCase().includes(search.toLowerCase());
      const matchesVisc = viscosity.length === 0 || viscosity.includes(p.viscosity);
      const matchesForm = formulation.length === 0 || formulation.includes(p.formulation);
      const matchesApp = application.length === 0 || application.includes(p.application);
      return matchesSearch && matchesVisc && matchesForm && matchesApp;
    });
  }, [liveProducts, search, viscosity, formulation, application]);

  const activeCount = viscosity.length + formulation.length + application.length;

  const FilterGroup = ({
    title,
    options,
    selected,
    onToggle,
  }: {
    title: string;
    options: string[];
    selected: string[];
    onToggle: (v: string) => void;
  }) => (
    <div className="border-b border-border py-5 first:pt-0">
      <h3 className="mb-3 font-display text-sm font-600 uppercase tracking-wider text-navy">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              onClick={() => onToggle(opt)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-card"
                  : "border-border bg-background text-foreground hover:border-primary/50",
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );

  const Filters = () => (
    <>
      <FilterGroup title="Viscosity" options={[...VISCOSITIES]} selected={viscosity} onToggle={(v) => toggle(v, viscosity, setViscosity)} />
      <FilterGroup
        title="Formulation"
        options={[...FORMULATIONS]}
        selected={formulation}
        onToggle={(v) => toggle(v as Formulation, formulation, setFormulation)}
      />
      <FilterGroup
        title="Application"
        options={[...APPLICATIONS]}
        selected={application}
        onToggle={(v) => toggle(v as Application, application, setApplication)}
      />
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-gradient-navy text-navy-foreground">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-16">
            <p className="text-xs font-600 uppercase tracking-wider text-accent">Digital Catalog</p>
            <h1 className="mt-2 font-display text-3xl font-700 sm:text-4xl md:text-5xl">Wholesale Lubricant Range</h1>
            <p className="mt-3 hidden sm:block max-w-2xl text-navy-foreground/75">
              Filter by the specs that matter in the bay. Pricing is account-based — call or request a quote
              for any product.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-4 sm:py-8 sm:px-6 lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-base font-600 text-navy">
                  <SlidersHorizontal className="h-4 w-4" /> Filters
                </span>
                {activeCount > 0 && (
                  <button onClick={clearAll} className="text-xs font-medium text-accent hover:underline">
                    Clear ({activeCount})
                  </button>
                )}
              </div>
              <div className="mt-4">
                <Filters />
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-6 flex flex-row items-center gap-2 sm:gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products…"
                  className="pl-9 h-11"
                />
              </div>
              <Button
                variant="outline"
                className="lg:hidden h-11 flex-shrink-0 px-3"
                onClick={() => setMobileFilters(true)}
              >
                <SlidersHorizontal className="h-4 w-4 sm:mr-2" /> 
                <span className="hidden sm:inline">Filters</span>
                {activeCount > 0 ? ` (${activeCount})` : ""}
              </Button>
            </div>

            <p className="mb-4 text-sm text-muted-foreground">
              Showing <span className="font-600 text-foreground">{filtered.length}</span> of {liveProducts.length} products
            </p>

            {isLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {/* Renders 6 sleek skeleton cards while loading */}
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 sm:p-12 text-center">
                <p className="font-display text-lg font-600 text-navy">No products match these filters</p>
                <p className="mt-2 text-sm text-muted-foreground">Try clearing some filters to see more.</p>
                <Button variant="outline" className="mt-4" onClick={clearAll}>Clear filters</Button>
              </div>
            )}
          </div>
        </div>
      </main>

      {mobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={() => setMobileFilters(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-background shadow-elevated transition-transform duration-300">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <span className="inline-flex items-center gap-2 font-display text-base font-600 text-navy">
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </span>
              <button onClick={() => setMobileFilters(false)} className="grid h-9 w-9 place-items-center rounded-md border border-border">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <Filters />
            </div>
            <div className="flex gap-3 border-t border-border p-4">
              <Button variant="outline" className="flex-1" onClick={clearAll}>Clear</Button>
              <Button variant="accent" className="flex-1" onClick={() => setMobileFilters(false)}>
                Show {filtered.length}
              </Button>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}

// ----------------------------------------------------
// THE NEW SKELETON COMPONENT
// ----------------------------------------------------
function ProductSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card animate-pulse">
      <div className="h-48 sm:h-auto sm:aspect-square w-full bg-slate-200 shrink-0 border-b border-border/30" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="h-3 w-1/3 bg-slate-200 rounded mb-2" />
        <div className="h-6 w-3/4 bg-slate-200 rounded mb-4" />
        <div className="h-4 w-full bg-slate-200 rounded mb-1" />
        <div className="h-4 w-5/6 bg-slate-200 rounded" />
        
        <div className="mt-auto pt-4">
          <div className="h-3 w-1/2 bg-slate-200 rounded mb-3" />
          <div className="flex gap-2">
            <div className="h-6 w-12 bg-slate-200 rounded-md" />
            <div className="h-6 w-16 bg-slate-200 rounded-md" />
          </div>
          <div className="mt-5 flex flex-col gap-2 pt-1">
            <div className="h-10 w-full bg-slate-200 rounded-md" />
            <div className="h-10 w-full bg-slate-200 rounded-md" />
            <div className="h-10 w-full bg-slate-200 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}