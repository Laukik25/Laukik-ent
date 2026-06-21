import { Link } from "@tanstack/react-router";
import { Droplets, Phone, MapPin, Mail } from "lucide-react";
import { SHOP } from "@/data/products";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-gradient-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-accent">
              <Droplets className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-700 tracking-wide">{SHOP.name}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-navy-foreground/70">
            Authorized wholesale distributor of premium Valvoline lubricants. Bulk supply for
            workshops, fleets and industrial operations — quoted, not carted.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-600 uppercase tracking-wider text-navy-foreground/90">Catalog</h4>
          <ul className="mt-4 space-y-2 text-sm text-navy-foreground/70">
            <li><Link to="/products" className="hover:text-navy-foreground">All Products</Link></li>
            <li><Link to="/products" className="hover:text-navy-foreground">Diesel & Heavy Duty</Link></li>
            <li><Link to="/products" className="hover:text-navy-foreground">Industrial</Link></li>
            <li><Link to="/contact" className="hover:text-navy-foreground">Request a Quote</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-600 uppercase tracking-wider text-navy-foreground/90">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm text-navy-foreground/70">
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <a href={SHOP.phoneHref} className="hover:text-navy-foreground">{SHOP.phone}</a>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <a href={`mailto:${SHOP.email}`} className="break-all hover:text-navy-foreground">{SHOP.email}</a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{SHOP.address}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-navy-foreground/55 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} {SHOP.name}. B2B wholesale only.</p>
          <p>No public pricing · No online checkout · Quote on request</p>
          <a href="/admin/catalog" className="text-xs text-navy-foreground/0 hover:text-navy-foreground ml-4">
            Admin Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
