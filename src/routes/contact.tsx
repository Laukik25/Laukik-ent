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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRODUCTS, SHOP } from "@/data/products";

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

     // 1. Grab the exact text the user typed into the boxes
     const business = (document.getElementById('business') as HTMLInputElement).value;
     const contact = (document.getElementById('contact') as HTMLInputElement).value;
     const phone = (document.getElementById('phone') as HTMLInputElement).value;
     const email = (document.getElementById('email') as HTMLInputElement).value;
     const needs = (document.getElementById('needs') as HTMLTextAreaElement).value;

     // 2. Send it to Supabase!
     const { error } = await supabase.from('leads').insert([
       { business, contact, phone, email, needs, status: 'New' }
     ]);

     // 3. Let the user know if it worked
     if (error) {
       console.error("Error sending lead:", error);
       alert("Failed to send quote request. Please try again.");
     } else {
       alert("Quote request sent successfully! We will contact you soon.");
       e.currentTarget.reset(); // Clears the form boxes automatically
     }
   };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-gradient-navy text-navy-foreground">
          {/* THE FIX: Reduced py-12 to py-8 on mobile to save space */}
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-16">
            <p className="text-xs font-600 uppercase tracking-wider text-accent">Get in touch</p>
            <h1 className="mt-2 font-display text-3xl font-700 sm:text-4xl md:text-5xl">Request Bulk Pricing</h1>
            <p className="mt-3 max-w-2xl text-navy-foreground/75">
              Pricing is account-based and never public. Call us for an instant quote, message us on
              WhatsApp, or send your requirements below — we reply within one business day.
            </p>
          </div>
        </section>

        {/* THE FIX: Reduced py-10 to py-8 on mobile */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-14 lg:grid lg:grid-cols-[1fr_1.4fr] lg:gap-10">
          
          {/* Contact details */}
          <div className="space-y-4">
            {/* THE FIX: Reduced p-5 to p-4 on mobile for all cards */}
            <a
              href={SHOP.phoneHref}
              className="flex items-center gap-4 rounded-xl bg-gradient-navy p-4 sm:p-5 text-navy-foreground shadow-card transition-transform hover:-translate-y-0.5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-accent">
                <Phone className="h-6 w-6" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs uppercase tracking-wider text-navy-foreground/70">Call sales direct</span>
                <span className="block truncate font-display text-xl font-700">{SHOP.phone}</span>
              </span>
            </a>

            <a
              href={SHOP.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-xl border border-success/30 bg-success/10 p-4 sm:p-5 transition-transform hover:-translate-y-0.5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-success text-success-foreground">
                <MessageCircle className="h-6 w-6" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs uppercase tracking-wider text-muted-foreground">Fastest reply</span>
                <span className="block font-display text-lg font-600 text-navy">Chat on WhatsApp</span>
              </span>
            </a>

            <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-card">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Warehouse & pickup</p>
                  <p className="mt-1 font-medium text-foreground">{SHOP.address}</p>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Email</p>
                  <a href={`mailto:${SHOP.email}`} className="mt-1 block break-all font-medium text-foreground hover:text-primary">
                    {SHOP.email}
                  </a>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Trade counter hours</p>
                  <p className="mt-1 font-medium text-foreground">Mon–Sat 8:30 AM – 7:00 PM </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          {/* THE FIX: Increased mt-8 to mt-10 to add a clear visual break between cards and the form on mobile */}
          <div className="mt-10 lg:mt-0">
            {submitted ? (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-success/30 bg-success/10 p-8 sm:p-10 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-success text-success-foreground">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-700 text-navy">Quote request received</h2>
                <p className="mt-2 max-w-md text-muted-foreground">
                  Thanks — our sales team will get back to you within one business day with trade pricing.
                  Need it sooner? Call us at{" "}
                  <a href={SHOP.phoneHref} className="font-600 text-primary hover:underline">{SHOP.phone}</a>.
                </p>
                <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>
                  Submit another request
                </Button>
              </div>
            ) : (
              // THE FIX: Reduced form padding from p-6 to p-5 on mobile to maximize horizontal space
              <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-card">
                <h2 className="font-display text-2xl font-700 text-navy">Tell us what you need</h2>
                <p className="mt-1 text-sm text-muted-foreground">Fields marked * are required.</p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="business">Business / Garage name *</Label>
                    {/* THE FIX: Added h-11 to all inputs for Apple-standard touch sizing */}
                    <Input id="business" required placeholder="e.g. Apex Auto Workshop" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact">Contact person *</Label>
                    <Input id="contact" required placeholder="Full name" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone number *</Label>
                    <Input id="phone" type="tel" required placeholder={SHOP.phone} className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="you@business.com" className="h-11" />
                  </div>
                  
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="needs">Specific needs / message</Label>
                    <Textarea
                      id="needs"
                      rows={4}
                      placeholder="Packaging sizes, delivery location, account setup, OEM specs required…"
                    />
                  </div>
                </div>

                <Button type="submit" variant="accent" size="lg" className="mt-6 w-full sm:w-auto h-12">
                  <Send className="h-4 w-4 mr-2" /> Send Quote Request
                </Button>
                <p className="mt-3 text-xs text-muted-foreground">
                  This is a B2B enquiry form. No payment is taken — we respond with account-based trade pricing.
                </p>
              </form>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}