import { Link } from "@tanstack/react-router";
import { Phone, FileText } from "lucide-react";
import type { Product } from "@/data/products";
import { SHOP } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
      <div className="relative aspect-square overflow-hidden bg-white">
        <span className="absolute left-3 top-3 z-10 rounded-md bg-navy px-2 py-1 font-display text-xs font-600 tracking-wide text-navy-foreground">
          {product.viscosity}
        </span>
        <span className="absolute right-3 top-3 z-10 rounded-md bg-accent/95 px-2 py-1 text-[10px] font-600 uppercase tracking-wider text-accent-foreground">
          {product.formulation}
        </span>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={800}
          height={800}
          className="h-full w-full object-contain p-6 transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-600 uppercase tracking-wider text-accent">{product.line}</p>
        <h3 className="mt-1 font-display text-lg font-600 leading-tight text-navy">{product.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>

        <div className="mt-4">
          <p className="text-[11px] font-600 uppercase tracking-wider text-muted-foreground">Available packaging</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.sizes.map((size) => (
              <Badge key={size} variant="secondary" className="rounded-md font-medium">
                {size}
              </Badge>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 pt-1">
          <Button asChild variant="accent" className="w-full">
            <a href={SHOP.phoneHref}>
              <Phone className="h-4 w-4" /> Call for Bulk Pricing
            </a>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link to="/contact">
              <FileText className="h-4 w-4" /> Request Quote
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
