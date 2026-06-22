import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Phone, MapPin, MessageCircle, Mail, Clock, CheckCircle2, Send } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { supabase } from "../lib/supabase"; 
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SHOP } from "@/data/products";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Request a Quote — Laukik Enterprises Wholesale Lubricants" },
      {
        name: "description",
        content:
          "Request bulk lubricant pricing or call our sales team. B2B quote form for garages, fleets and industrial buyers. WhatsApp and phone available.",
      },
      { property: "og:title", content: "Request a Quote — Laukik Enterprises" },
      { property: "og:description", content: "Get trade pricing for bulk Valvoline lubricants. Call, WhatsApp or submit the form." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
     e.preventDefault();

     const business = (document.getElementById('business') as HTMLInputElement).value;
     const contact = (document.getElementById('contact') as HTMLInputElement).value;
     const phone = (document.getElementById('phone') as HTMLInputElement).value;
     const email = (document.getElementById('email') as HTMLInputElement).value;
     const needs = (document.getElementById('needs') as HTMLTextAreaElement).value;

     const { error } = await supabase.from('leads').insert([
       { business, contact, phone, email, needs, status: 'New' }
     ]);

     if (error) {
       console.error("Error sending lead:", error);
       alert("Failed to send quote request. Please try again.");
     } else {
       e.currentTarget.reset(); 
       setSubmitted(true);
     }
   };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-gradient-navy text-navy-foreground">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-16">
            <p className="text-xs font-600 uppercase tracking-wider text-accent">Get in touch</p>
            <h1 className="mt-2 font-display text-3xl font-700 sm:text-4xl md:text-5xl">Request Bulk Pricing</h1>
            <p className="mt-3 max-w-2xl text-navy-foreground/75 text-sm sm:text-base">
              Pricing is account-based and never public. Call us for an instant quote, message us on
              WhatsApp, or send your requirements below — we reply within one business day.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-14 lg:grid lg:grid-cols-[1fr_1.4fr] lg:gap-10">
          
          {/* THE FIX: Restructured the entire left column to be massively more compact on mobile */}
          <div className="space-y-4 sm:space-y-6">
            
            {/* Side-by-Side App-Style Buttons on Mobile */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <a
                href={SHOP.phoneHref}
                className="flex flex-col items-center justify-center gap-2 rounded-xl bg-gradient-navy p-4 text-center text-navy-foreground shadow-card transition-transform hover:-translate-y-0.5"
              >
                <Phone className="h-6 w-6 text-accent" />
                <div>
                  <span className="block font-display text-sm sm:text-base font-600">Call Sales</span>
                  <span className="mt-0.5 block text-[10px] sm:text-xs text-navy-foreground/70">{SHOP.phone}</span>
                </div>
              </a>

              <a
                href={SHOP.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/10 p-4 text-center transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="h-6 w-6 text-success" />
                <div>
                  <span className="block font-display text-sm sm:text-base font-600 text-navy">WhatsApp</span>
                  <span className="mt-0.5 block text-[10px] sm:text-xs text-muted-foreground">Fastest reply</span>
                </div>
              </a>
            </div>

            {/* Streamlined Details Card */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="text-[11px] font-600 uppercase tracking-wider text-muted-foreground">Warehouse & Pickup</p>
                  <p className="mt-1 text-sm font-medium text-foreground">{SHOP.address}</p>
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="text-[11px] font-600 uppercase tracking-wider text-muted-foreground">Email</p>
                  <a href={`mailto:${SHOP.email}`} className="mt-1 block text-sm font-medium text-foreground hover:text-primary">
                    {SHOP.email}
                  </a>
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="text-[11px] font-600 uppercase tracking-wider text-muted-foreground">Trade Hours</p>
                  <p className="mt-1 text-sm font-medium text-foreground">Mon–Sat 8:30 AM – 7:00 PM </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="mt-8 lg:mt-0">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-success/30 bg-success/10 p-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-success text-success-foreground">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h2 className="mt-5 font-display text-xl sm:text-2xl font-700 text-navy">Quote request received</h2>
                <p className="mt-2 text-sm sm:text-base text-muted-foreground">
                  Thanks — our sales team will get back to you within one business day with trade pricing.
                </p>
                <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>
                  Submit another request
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-5 sm:p-8 shadow-sm">
                <h2 className="font-display text-xl sm:text-2xl font-700 text-navy">Tell us what you need</h2>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">Fields marked * are required.</p>

                <div className="mt-5 grid gap-4 sm:gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="business" className="text-xs sm:text-sm">Business / Garage name *</Label>
                    <Input id="business" required placeholder="e.g. Apex Auto Workshop" className="h-11 bg-white" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contact" className="text-xs sm:text-sm">Contact person *</Label>
                    <Input id="contact" required placeholder="Full name" className="h-11 bg-white" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-xs sm:text-sm">Phone number *</Label>
                    <Input id="phone" type="tel" required placeholder={SHOP.phone} className="h-11 bg-white" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs sm:text-sm">Email</Label>
                    <Input id="email" type="email" placeholder="you@business.com" className="h-11 bg-white" />
                  </div>
                  
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="needs" className="text-xs sm:text-sm">Specific needs / message</Label>
                    <Textarea
                      id="needs"
                      rows={3}
                      className="resize-none bg-white"
                      placeholder="Packaging sizes, delivery location, OEM specs required…"
                    />
                  </div>
                </div>

                <Button type="submit" variant="accent" size="lg" className="mt-6 w-full sm:w-auto h-12 text-sm sm:text-base">
                  <Send className="h-4 w-4 mr-2" /> Send Quote Request
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}