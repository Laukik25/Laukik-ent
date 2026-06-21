import { createFileRoute } from "@tanstack/react-router";
import { Building2, Phone, MapPin, MessageCircle } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SHOP } from "@/data/products";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Laukik Admin" },
      { name: "description", content: "Business settings for Laukik Enterprises wholesale distribution." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <AdminShell title="Settings" subtitle="Manage your business contact details">
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-600 text-navy">
            <Building2 className="h-5 w-5" /> Business profile
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="s-name">Business name</Label>
              <Input id="s-name" defaultValue={SHOP.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-phone" className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Sales phone</Label>
              <Input id="s-phone" defaultValue={SHOP.phone} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-wa" className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp link</Label>
              <Input id="s-wa" defaultValue={SHOP.whatsapp} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="s-addr" className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Warehouse address</Label>
              <Input id="s-addr" defaultValue={SHOP.address} />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline">Cancel</Button>
            <Button variant="accent">Save changes</Button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
