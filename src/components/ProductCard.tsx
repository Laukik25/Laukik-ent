import { Link } from "@tanstack/react-router";
import { Phone, FileText } from "lucide-react";
import type { Product } from "@/data/products";
import { SHOP } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ProductCard({ product }: { product: Product }) {
  return (
    // Added h-full so all cards in a row stretch to match the tallest one perfectly
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
      
      {/* THE FIX: h-48 on mobile (shorter rectangle), perfect square on larger screens */}
      <div className="relative h-48 sm:h-auto sm:aspect-square w-full overflow-hidden bg-white shrink-0">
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
          // THE FIX: Reduced image padding from p-6 to p-4 on mobile so the oil jug doesn't look tiny
          className="h-full w-full object-contain p-4 sm:p-6 transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* THE FIX: Reduced text padding from p-5 to p-4 on mobile to give text more breathing room */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-600 uppercase tracking-wider text-accent">{product.line}</p>
        <h3 className="mt-1 font-display text-lg font-600 leading-tight text-navy">{product.name}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>

        {/* mt-auto pushes the buttons to the bottom of the card, keeping them aligned across the grid */}
        <div className="mt-auto pt-4">
          <p className="text-[11px] font-600 uppercase tracking-wider text-muted-foreground">Available packaging</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.sizes.map((size) => (
              <Badge key={size} variant="secondary" className="rounded-md font-medium">
                {size}
              </Badge>
            ))}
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
      </div>
    </article>
  );
}