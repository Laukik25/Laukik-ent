import { useMemo, useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "../lib/supabase";
import { Inbox, Search, TrendingUp, Phone, Clock, CheckCircle2, FileText, Printer, X, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Lead Inbox — Laukik Admin" },
      { name: "description", content: "Internal lead tracker for Laukik Enterprises wholesale distribution." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Status = "New" | "Contacted" | "Quoted" | "Won";

interface Lead {
  id: string;
  date: string;
  business: string;
  contact: string;
  phone: string;
  volume: string;
  status: Status;
}

const STATUS_STYLES: Record<Status, string> = {
  New: "bg-accent/15 text-accent border-accent/30",
  Contacted: "bg-warning/15 text-warning-foreground border-warning/40",
  Quoted: "bg-primary/15 text-primary border-primary/30",
  Won: "bg-success/15 text-success border-success/30",
};

function AdminPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Status | "All">("All");
  const [leads, setLeads] = useState<any[]>([]);

  // QUOTE GENERATOR STATE
  const [quotingLead, setQuotingLead] = useState<any>(null);
  const [quotePrice, setQuotePrice] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("Price includes standard delivery within city limits. GST extra as applicable. Quote valid for 15 days.");

  useEffect(() => {
    const fetchLeads = async () => {
      const { data } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) {
        setLeads(data);
      }
    };
    fetchLeads();
  }, []);

  const updateStatus = async (id: string, newStatus: Status) => {
    setLeads(leads.map(l => l.id === id ? { ...l, status: newStatus } : l));
    const { error } = await supabase.from('leads').update({ status: newStatus }).eq('id', id);
    if (error) {
      alert("Failed to update status. Please try again.");
    }
  };

  const deleteLead = async (id: string) => {
    const isConfirmed = window.confirm("Are you sure you want to permanently delete this lead?");
    if (!isConfirmed) return;
    setLeads(leads.filter(l => l.id !== id));
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (error) {
      alert("Failed to delete lead.");
    }
  };

  const filtered = useMemo(
    () =>
      leads.filter((l) => {
        const matchesSearch =
          !search ||
          l.business.toLowerCase().includes(search.toLowerCase()) ||
          l.phone.includes(search);
        const matchesFilter = filter === "All" || l.status === filter;
        return matchesSearch && matchesFilter;
      }),
    [search, filter, leads],
  );

  const stats = [
    { label: "New leads", value: leads.filter((l) => l.status === "New").length, icon: Inbox, tone: "text-accent" },
    { label: "In progress", value: leads.filter((l) => l.status === "Contacted" || l.status === "Quoted").length, icon: Clock, tone: "text-primary" },
    { label: "Won this month", value: leads.filter((l) => l.status === "Won").length, icon: CheckCircle2, tone: "text-success" },
    { label: "Conversion", value: leads.length ? `${Math.round((leads.filter(l => l.status === "Won").length / leads.length) * 100)}%` : "0%", icon: TrendingUp, tone: "text-navy" },
  ];

  if (quotingLead) {
    return (
      <div className="min-h-screen bg-muted/40 p-4 sm:p-8 flex justify-center print:bg-white print:p-0 print:block">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-6 print:block print:max-w-none print:gap-0">
          
          <div className="w-full lg:w-1/3 bg-card p-6 rounded-2xl shadow-card border border-border h-fit print:hidden">
            <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
              <h3 className="font-display text-lg font-700 text-navy flex items-center gap-2">
                <FileText className="h-5 w-5 text-accent" /> Build Quote
              </h3>
              <button onClick={() => setQuotingLead(null)} className="p-2 bg-muted rounded-full hover:bg-muted-foreground/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-5">
              <div>
                <label className="text-sm font-600 text-navy">Pricing & Products Offered</label>
                {/* Replace your existing quotePrice textarea with this one */}
<textarea
  value={quotePrice}
  onChange={(e) => setQuotePrice(e.target.value)}
  className="w-full mt-1.5 border border-input rounded-md p-3 text-sm h-40 bg-background focus:outline-none focus:ring-2 focus:ring-accent"
  placeholder="Enter items in this format:&#10;Valvoline 15W40 | 2 Drums | ₹12,000&#10;Valvoline 20W50 | 1 Drum | ₹8,500"
/>
              </div>
              <div>
                <label className="text-sm font-600 text-navy">Terms & Conditions</label>
                <textarea
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  className="w-full mt-1.5 border border-input rounded-md p-3 text-sm h-24 bg-background focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              
              <Button onClick={() => window.print()} variant="accent" className="w-full mt-6 flex items-center gap-2 h-12">
                <Printer className="w-4 h-4" /> Save as PDF / Print
              </Button>
            </div>
          </div>

          <div className="w-full lg:w-2/3 flex justify-center print:block print:w-full">
            <div className="w-full max-w-[210mm] min-h-[297mm] bg-white p-10 sm:p-14 shadow-elevated rounded-lg print:shadow-none print:p-0 print:rounded-none flex flex-col">
              
              <div className="border-b-2 border-navy pb-6 mb-8 flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-display font-900 text-navy uppercase tracking-wider">Laukik Enterprises</h1>
                  <p className="text-sm font-600 text-muted-foreground mt-1">Authorized Wholesale Distributor</p>
                  <p className="text-sm text-muted-foreground">Ahilyanagar, Maharashtra</p>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-accent tracking-widest uppercase">Quotation</h2>
                  <p className="text-sm text-muted-foreground mt-2 font-medium">Date: {new Date().toLocaleDateString('en-IN')}</p>
                  <p className="text-sm text-muted-foreground uppercase">Ref: LE-{quotingLead.id?.slice(0,6) || "NEW"}</p>
                </div>
              </div>

              <div className="mb-10 grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Prepared For:</h3>
                  <p className="font-bold text-lg text-navy">{quotingLead.business}</p>
                  <p className="text-foreground font-medium">Attn: {quotingLead.contact}</p>
                  <p className="text-foreground">{quotingLead.phone}</p>
                  {quotingLead.email && <p className="text-foreground">{quotingLead.email}</p>}
                </div>
                <div className="bg-muted/30 p-4 rounded-lg print:border print:border-border print:bg-transparent">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Customer Request:</h3>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{quotingLead.needs || "Standard bulk supply enquiry."}</p>
                </div>
              </div>

             {/* Replace the current "Proposed Supply & Pricing" section with this cleaner table-based version */}
<div className="mb-12 flex-1">
  <h3 className="text-sm font-bold text-navy border-b border-border pb-2 mb-4 uppercase tracking-wider">Proposed Supply & Pricing</h3>
  
  {/* The Table Layout */}
  <table className="w-full text-left text-sm border-collapse">
    <thead>
      <tr className="border-b border-border">
        <th className="py-2 text-muted-foreground font-600">Product</th>
        <th className="py-2 text-muted-foreground font-600 text-right">Qty</th>
        <th className="py-2 text-muted-foreground font-600 text-right">Price(per piece)</th>
      </tr>
    </thead>
    <tbody>
      {quotePrice.split('\n').map((line, i) => (
        <tr key={i} className="border-b border-border/50">
          <td className="py-3 text-navy font-medium">{line.split('|')[0]?.trim() || '-'}</td>
          <td className="py-3 text-right">{line.split('|')[1]?.trim() || '-'}</td>
          <td className="py-3 text-right font-bold">{line.split('|')[2]?.trim() || '-'}</td>
        </tr>
      ))}
    </tbody>
  </table>
  <p className="mt-4 text-xs italic text-muted-foreground">
    *Format your input in the control panel as: Product Name | Qty | Price (separated by |)
  </p>
</div>

              <div className="mt-auto pt-8 border-t border-border">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Terms & Conditions</h3>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">{quoteNotes}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShell title="Lead Inbox" subtitle="Manage incoming bulk pricing enquiries">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5 shadow-card dark:bg-white/5 dark:border-white/10">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <s.icon className={cn("h-5 w-5", s.tone)} />
            </div>
            <p className="mt-2 font-display text-3xl font-700 text-navy">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden dark:bg-white/5 dark:border-white/10">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search business or phone…"
              className="pl-9 dark:bg-black/20 dark:border-white/10"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["All", "New", "Contacted", "Quoted", "Won"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-600 transition-colors",
                  /* THE FIX: Replaced the clashing background colors with beautiful dark mode overrides */
                  filter === f 
                    ? "bg-navy text-navy-foreground dark:bg-white/20 dark:text-white" 
                    : "bg-secondary text-muted-foreground hover:text-foreground dark:bg-white/5 dark:text-muted-foreground dark:hover:text-white dark:hover:bg-white/10",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground bg-muted/20 dark:border-white/10 dark:bg-black/20">
                <th className="px-5 py-3 font-600">Business Details</th>
                <th className="px-5 py-3 font-600">Phone & Email</th>
                <th className="px-5 py-3 font-600">Customer Needs</th>
                <th className="px-5 py-3 font-600">Status</th>
                <th className="px-5 py-3 font-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b border-border last:border-0 transition-colors hover:bg-muted/50 dark:border-white/10 dark:hover:bg-white/5">
                  <td className="px-5 py-4">
                    <div className="font-600 text-foreground">{l.business}</div>
                    <div className="text-xs text-muted-foreground">Attn: {l.contact}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-foreground">{l.phone}</div>
                    <div className="text-xs text-muted-foreground">{l.email || "No email"}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-xs text-muted-foreground max-w-[220px] truncate" title={l.needs}>
                      {l.needs || "No specific details provided"}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={l.status}
                      onChange={(e) => updateStatus(l.id, e.target.value as Status)}
                      className={cn(
                        "h-7 rounded-full border px-2.5 text-xs font-600 outline-none cursor-pointer appearance-none transition-colors text-center dark:bg-transparent dark:text-white dark:border-white/20",
                        STATUS_STYLES[l.status as Status]
                      )}
                    >
                      <option value="New" className="dark:bg-background">New</option>
                      <option value="Contacted" className="dark:bg-background">Contacted</option>
                      <option value="Quoted" className="dark:bg-background">Quoted</option>
                      <option value="Won" className="dark:bg-background">Won</option>
                    </select>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button asChild variant="outline" size="sm" className="h-8 w-8 p-0 dark:border-white/10 dark:hover:bg-white/10">
                        <a href={`tel:${l.phone.replace(/[^+\d]/g, "")}`} title="Call Customer"><Phone className="h-3.5 w-3.5" /></a>
                      </Button>
                      <Button onClick={() => setQuotingLead(l)} variant="accent" size="sm" className="h-8 px-2.5">
                        <FileText className="h-3.5 w-3.5 mr-1.5" /> Quote
                      </Button>
                      <Button 
                        onClick={() => deleteLead(l.id)} 
                        variant="outline" 
                        size="sm" 
                        className="h-8 w-8 p-0 border-transparent text-red-500 hover:bg-red-50 hover:border-red-200 hover:text-red-700 dark:hover:bg-red-500/20 dark:hover:border-red-500/30"
                        title="Delete Lead"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-border md:hidden dark:divide-white/10">
          {filtered.map((l) => (
            <div key={l.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-600 text-foreground">{l.business}</p>
                  <p className="text-xs text-muted-foreground">{l.contact}</p>
                </div>
                <select
                  value={l.status}
                  onChange={(e) => updateStatus(l.id, e.target.value as Status)}
                  className={cn(
                    "h-7 rounded-full border px-2.5 text-xs font-600 outline-none cursor-pointer appearance-none transition-colors text-center shrink-0 dark:bg-transparent dark:text-white dark:border-white/20",
                    STATUS_STYLES[l.status as Status]
                  )}
                >
                  <option value="New" className="dark:bg-background">New</option>
                  <option value="Contacted" className="dark:bg-background">Contacted</option>
                  <option value="Quoted" className="dark:bg-background">Quoted</option>
                  <option value="Won" className="dark:bg-background">Won</option>
                </select>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 text-sm bg-muted/20 p-2.5 rounded-lg border border-border/50 dark:bg-black/20 dark:border-white/10">
                <div>
                  <p className="text-[10px] font-600 uppercase tracking-wider text-muted-foreground">Contact</p>
                  <p className="text-foreground">{l.phone}</p>
                </div>
                <div>
                  <p className="text-[10px] font-600 uppercase tracking-wider text-muted-foreground">Request Details</p>
                  <p className="text-foreground line-clamp-2 text-xs">{l.needs || "None"}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2 w-full">
                <Button asChild variant="outline" size="sm" className="flex-1 dark:border-white/10 dark:hover:bg-white/10">
                  <a href={`tel:${l.phone.replace(/[^+\d]/g, "")}`}><Phone className="h-3.5 w-3.5 mr-1.5" /> Call</a>
                </Button>
                <Button onClick={() => setQuotingLead(l)} variant="accent" size="sm" className="flex-1">
                  <FileText className="h-3.5 w-3.5 mr-1.5" /> Quote
                </Button>
                <Button 
                  onClick={() => deleteLead(l.id)} 
                  variant="outline" 
                  size="sm" 
                  className="px-2.5 border-transparent text-red-500 hover:bg-red-50 hover:border-red-200 hover:text-red-700 dark:hover:bg-red-500/20 dark:hover:border-red-500/30"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="p-12 text-center text-sm text-muted-foreground">No leads match your search.</div>
        )}
      </div>
    </AdminShell>
  );
}