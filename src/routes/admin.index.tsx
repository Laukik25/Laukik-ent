import { useMemo, useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "../lib/supabase";
import { Inbox, Search, TrendingUp, Phone, Clock, CheckCircle2, FileText, Printer, X, Trash2, Plus, Minus } from "lucide-react";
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

  // Quote Generator State
  const [quotingLead, setQuotingLead] = useState<any>(null);
  const [quoteItems, setQuoteItems] = useState([{ desc: "", qty: "", price: "" }]);
  const [quoteNotes, setQuoteNotes] = useState("Price includes standard delivery within city limits. GST extra as applicable. Quote valid for 15 days.");

  // Line item handlers
  const addItem = () => setQuoteItems([...quoteItems, { desc: "", qty: "", price: "" }]);
  const updateItem = (index: number, field: string, value: string) => {
    const newItems = [...quoteItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setQuoteItems(newItems);
  };
  const removeItem = (index: number) => {
    if (quoteItems.length > 1) {
      setQuoteItems(quoteItems.filter((_, i) => i !== index));
    }
  };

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

  // ==========================================
  // VIEW 1: THE PDF QUOTE GENERATOR (FULL SCREEN)
  // ==========================================
  if (quotingLead) {
    return (
      <>
        <div className="min-h-screen bg-muted/40 p-4 sm:p-8 flex justify-center print:bg-white print:p-0 print:block print:min-h-0">
          <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-6 print:block print:w-full print:m-0 print:gap-0">
            
            {/* CONTROLS (Hidden when printing) */}
            <div className="w-full lg:w-1/3 bg-card p-6 rounded-2xl shadow-card border border-border h-fit print:hidden dark:bg-card dark:border-white/10">
              <div className="flex items-center justify-between mb-6 border-b border-border pb-4 dark:border-white/10">
                <h3 className="font-display text-lg font-700 text-navy flex items-center gap-2 dark:text-foreground">
                  <FileText className="h-5 w-5 text-accent"/> Build Quote
                </h3>
                <button onClick={() => setQuotingLead(null)} className="p-2 bg-muted rounded-full hover:bg-muted-foreground/20 transition-colors dark:bg-white/10 dark:hover:bg-white/20">
                  <X className="w-4 h-4 dark:text-white"/>
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-600 text-navy mb-3 block dark:text-foreground">Line Items</label>
                  <div className="space-y-3">
                    {quoteItems.map((item, index) => (
                      <div key={index} className="flex gap-2 items-start bg-muted/30 p-2 rounded-md border border-border/50 dark:bg-black/20 dark:border-white/5">
                        <div className="flex-1 space-y-2">
                          <input
                            placeholder="Product name (e.g. 15W40 Drum)"
                            value={item.desc}
                            onChange={(e) => updateItem(index, 'desc', e.target.value)}
                            className="w-full border border-input rounded p-2 text-xs bg-background focus:ring-1 focus:ring-accent dark:bg-black/40 dark:border-white/10 dark:text-white"
                          />
                          <div className="flex gap-2">
                            <input
                              placeholder="Qty"
                              value={item.qty}
                              onChange={(e) => updateItem(index, 'qty', e.target.value)}
                              className="w-1/3 border border-input rounded p-2 text-xs bg-background focus:ring-1 focus:ring-accent dark:bg-black/40 dark:border-white/10 dark:text-white"
                            />
                            <input
                              placeholder="Price"
                              value={item.price}
                              onChange={(e) => updateItem(index, 'price', e.target.value)}
                              className="w-2/3 border border-input rounded p-2 text-xs bg-background focus:ring-1 focus:ring-accent dark:bg-black/40 dark:border-white/10 dark:text-white"
                            />
                          </div>
                        </div>
                        <button 
                          onClick={() => removeItem(index)}
                          className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded mt-1 transition-colors"
                        >
                          <Minus className="w-4 h-4"/>
                        </button>
                      </div>
                    ))}
                  </div>
                  <Button onClick={addItem} variant="outline" size="sm" className="w-full mt-3 border-dashed dark:border-white/20 dark:hover:bg-white/5">
                    <Plus className="w-4 h-4 mr-2"/> Add Item
                  </Button>
                </div>

                <div>
                  <label className="text-sm font-600 text-navy block mb-1.5 dark:text-foreground">Terms & Conditions</label>
                  <textarea
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    className="w-full border border-input rounded-md p-3 text-sm h-24 bg-background focus:outline-none focus:ring-2 focus:ring-accent dark:bg-black/20 dark:border-white/10 dark:text-white"
                  />
                </div>
                
                <Button onClick={() => window.print()} variant="accent" className="w-full flex items-center gap-2 h-12 shadow-lg">
                  <Printer className="w-4 h-4"/> Save as PDF / Print
                </Button>
              </div>
            </div>

            {/* PDF DOCUMENT (Visible when printing) */}
            <div className="w-full lg:w-2/3 flex justify-center print:block print:w-full">
              {/* THE FIX: Added id="printable-quote" right here so the CSS knows what to print! */}
              <div id="printable-quote" className="w-full max-w-[210mm] min-h-[297mm] bg-white text-black p-10 sm:p-14 shadow-elevated rounded-lg print:shadow-none print:p-12 print:rounded-none print:max-w-none print:w-full flex flex-col">
                
                <div className="border-b-2 border-black pb-6 mb-8 flex justify-between items-start">
                  <div>
                    <h1 className="text-3xl font-display font-900 text-black uppercase tracking-wider">Laukik Enterprises</h1>
                    <p className="text-sm font-600 text-gray-600 mt-1">Authorized Wholesale Distributor</p>
                    <p className="text-sm text-gray-600">Ahilyanagar, Maharashtra</p>
                  </div>
                  <div className="text-right">
                    <h2 className="text-2xl font-bold text-gray-800 tracking-widest uppercase">Quotation</h2>
                    <p className="text-sm text-gray-500 mt-2 font-medium">Date: {new Date().toLocaleDateString('en-IN')}</p>
                    <p className="text-sm text-gray-500 uppercase">Ref: LE-{quotingLead.id?.slice(0,6) || "NEW"}</p>
                  </div>
                </div>

                <div className="mb-10 grid grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Prepared For:</h3>
                    <p className="font-bold text-lg text-black">{quotingLead.business}</p>
                    <p className="text-black font-medium">Attn: {quotingLead.contact}</p>
                    <p className="text-black">{quotingLead.phone}</p>
                    {quotingLead.email && <p className="text-black">{quotingLead.email}</p>}
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg print:border print:border-gray-200 print:bg-transparent">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Supplier & Payment Details:</h3>
                    <div className="space-y-1">
                      <p className="text-sm text-black"><span className="font-bold">Bank:</span> [Your Bank Name]</p>
                      <p className="text-sm text-black"><span className="font-bold">A/C No:</span> [Your Account Number]</p>
                      <p className="text-sm text-black"><span className="font-bold">IFSC:</span> [Your IFSC Code]</p>
                      <p className="text-sm text-black pt-1 mt-1 border-t border-gray-200 print:border-gray-300">
                        <span className="font-bold">GSTIN:</span> 
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-12 flex-1">
                  <h3 className="text-sm font-bold text-black border-b border-gray-200 pb-2 mb-4 uppercase tracking-wider">Proposed Supply & Pricing</h3>
                  
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b-2 border-gray-300">
                        <th className="py-2 text-gray-500 font-bold uppercase tracking-wider text-xs">Product Description</th>
                        <th className="py-2 text-gray-500 font-bold uppercase tracking-wider text-xs text-center w-24">Qty</th>
                        <th className="py-2 text-gray-500 font-bold uppercase tracking-wider text-xs text-right w-32">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quoteItems.map((item, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-3 text-black font-medium">{item.desc || <span className="text-transparent">.</span>}</td>
                          <td className="py-3 text-black text-center">{item.qty}</td>
                          <td className="py-3 text-black text-right font-bold">{item.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-auto pt-8 border-t border-gray-200">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Terms & Conditions</h3>
                  <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">{quoteNotes}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </>
    );
  }

  // ==========================================
  // VIEW 2: THE NORMAL DASHBOARD
  // ==========================================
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