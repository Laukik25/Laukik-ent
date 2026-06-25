import { Link } from "@tanstack/react-router";
import { Phone, FileText, Package, MessageCircle, CheckCircle2, Zap } from "lucide-react"; 
import type { Product } from "@/data/products";
import { SHOP } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// We extend your existing Product type right here to accept the new fields
type ExtendedProduct = Product & {
  application?: string;
  benefit?: string;
  description?: string;
};

export function ProductCard({ product }: { product: ExtendedProduct }) {
  const hasImage = Boolean(
    product.image && 
    !product.image.includes('/null') && 
    !product.image.includes('/undefined') && 
    !product.image.endsWith('/product-images/')
  );

  const getWhatsAppLink = (productName: string) => {
    const message = `Hi, I'm interested in a bulk quote for ${productName}. Could you please send me the trade pricing?`;
    const baseUrl = SHOP.whatsapp || "https://wa.me/"; 
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}text=${encodeURIComponent(message)}`;
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated dark:bg-gradient-to-b dark:from-white/[0.03] dark:to-transparent dark:border-white/[0.05]">
      <div className="relative h-48 sm:h-auto sm:aspect-square w-full overflow-hidden bg-slate-50 shrink-0 border-b border-border/30 flex items-center justify-center dark:bg-white/5 dark:border-white/5">
        
        <span className="absolute left-3 top-3 z-10 rounded-md bg-navy px-2 py-1 font-display text-xs font-600 tracking-wide text-navy-foreground shadow-sm dark:bg-white/15 dark:text-white dark:backdrop-blur-md">
          {product.viscosity}
        </span>
        <span className="absolute right-3 top-3 z-10 rounded-md bg-accent/95 px-2 py-1 text-[10px] font-600 uppercase tracking-wider text-accent-foreground shadow-sm">
          {product.formulation}
        </span>

        {hasImage ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-4 sm:p-6 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground/30">
            <Package className="h-16 w-16 mb-2 stroke-[1.5]" />
            <span className="text-[10px] font-700 uppercase tracking-widest">Image Pending</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-600 uppercase tracking-wider text-accent">{product.line}</p>
        <h3 className="mt-1 font-display text-lg font-600 leading-tight text-navy">{product.name}</h3>
        
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {product.description || "Premium wholesale lubricant."}
        </p>

        {/* THE NEW FEATURE: Application & Benefit Badges */}
        {(product.application || product.benefit) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {product.application && (
              <span className="inline-flex items-center gap-1 rounded-md bg-navy/5 px-2 py-1 text-[10px] font-700 uppercase tracking-wider text-navy dark:bg-white/10 dark:text-white border border-navy/10 dark:border-white/10">
                <CheckCircle2 className="h-3 w-3 text-accent" /> {product.application}
              </span>
            )}
            {product.benefit && (
              <span className="inline-flex items-center gap-1 rounded-md bg-success/10 px-2 py-1 text-[10px] font-700 uppercase tracking-wider text-success dark:bg-success/20 border border-success/20">
                <Zap className="h-3 w-3" /> {product.benefit}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4">
          <p className="text-[11px] font-600 uppercase tracking-wider text-muted-foreground">Available packaging</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.sizes && product.sizes.length > 0 ? (
              product.sizes.map((size: string) => (
                <Badge key={size} variant="secondary" className="rounded-md font-medium dark:bg-white/10 dark:text-white dark:hover:bg-white/20">
                  {size}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-muted-foreground italic">Multiple sizes available</span>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2 pt-1">
            <Button asChild variant="outline" className="w-full border-success/50 text-success hover:bg-success/10 hover:text-success hover:border-success transition-colors">
              <a href={getWhatsAppLink(product.name)} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4 mr-2" /> Quick Chat
              </a>
            </Button>
            <Button asChild variant="accent" className="w-full">
              <a href={SHOP.phoneHref}>
                <Phone className="h-4 w-4 mr-2" /> Call for Pricing
              </a>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link to="/contact">
                <FileText className="h-4 w-4 mr-2" /> Request Quote
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}