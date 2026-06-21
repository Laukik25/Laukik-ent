import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "../lib/supabase";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  UploadCloud,
  X,
  Package,
  ImageIcon,
  ExternalLink,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { PRODUCTS, VISCOSITIES } from "@/data/products";

export const Route = createFileRoute("/admin/catalog")({
  head: () => ({
    meta: [
      { title: "Product Catalog Manager — Laukik Admin" },
      { name: "description", content: "Manage wholesale product inventory for Laukik Enterprises." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CatalogManager,
});

const CATEGORIES = [
  "Passenger Car",
  "Heavy Duty",
  "tractor",
  "Mixed Fleet",
  "Industrial / Hydraulic",
] as const;

const PACKAGING_OPTIONS = ["1L","2L","3L", "4L", "5L","10L", "20L", "210L Drum",] as const;

interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  viscosity: string;
  image: string;
  sizes: string[];
  msds: string;
  tds: string;
  inStock: boolean;
}

function lineToCategory(line: string): string {
  if (line.toLowerCase().includes("diesel")) return "Heavy Duty Diesel";
  if (line.toLowerCase().includes("fleet")) return "Mixed Fleet";
  if (line.toLowerCase().includes("hydraulic") || line.toLowerCase().includes("gear"))
    return "Industrial / Hydraulic";
  return "Passenger Car";
}

const INITIAL: CatalogProduct[] = PRODUCTS.map((p, i) => ({
  id: p.id,
  name: p.name,
  category: lineToCategory(p.line),
  viscosity: p.viscosity,
  image: p.image,
  sizes: p.sizes,
  msds: `https://docs.prolube.com/msds/${p.id}.pdf`,
  tds: `https://docs.prolube.com/tds/${p.id}.pdf`,
  inStock: i % 5 !== 3,
}));

type FormState = {
  name: string;
  category: string;
  viscosity: string;
  image: string;
  sizes: string[];
  msds: string;
  tds: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  category: "",
  viscosity: "",
  image: "",
  sizes: [],
  msds: "",
  tds: "",
};

function CatalogManager() {
  const [products, setProducts] = useState<CatalogProduct[]>(INITIAL);
  // Fetch live items from Supabase when the page loads
useEffect(() => {
  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error fetching inventory:", error.message);
    } else if (data) {
      // Map the database fields to match the UI's expected names
      const mappedData = data.map((p: any) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        viscosity: p.viscosity,
        image: p.image_url,
        sizes: p.sizes || [],
        msds: p.msds_link || "",
        tds: p.tds_link || "",
        inStock: p.is_in_stock ?? true
      }));
      setProducts(mappedData);
    }
  };

  fetchProducts();
}, []);
  const [search, setSearch] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  // Authentication States
  const [session, setSession] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(true); // Starts true to check session first
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
  // Check active session
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session);
    setAuthLoading(false);
  });

  // Listen for login/logout events
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session);
  });

  return () => subscription.unsubscribe();
  }, []);
  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setAuthLoading(true);
  const { error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password: authPassword,
  });
  
  if (error) {
    alert(error.message);
  }
  setAuthLoading(false);
};


  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          !search ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase()) ||
          p.viscosity.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, search],
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSheetOpen(true);
  };

  const openEdit = (p: CatalogProduct) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      viscosity: p.viscosity,
      image: p.image,
      sizes: p.sizes,
      msds: p.msds,
      tds: p.tds,
    });
    setSheetOpen(true);
  };

  const toggleStock = async (productId: string, currentStatus: boolean) => {
    // 1. Tell Supabase to flip the status
    const { error } = await supabase
      .from('products')
      .update({ is_in_stock: !currentStatus })
      .eq('id', productId);

    if (error) {
      console.error("Failed to update status:", error);
      alert("Could not update product status.");
      return;
    }

    // 2. Refresh the page so you can see the change!
    window.location.reload(); 
  };
  const toggleSize = (size: string) =>
    setForm((f) => ({
      ...f,
      sizes: f.sizes.includes(size) ? f.sizes.filter((s) => s !== size) : [...f.sizes, size],
    }));

  const handleFile = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setForm((f) => ({ ...f, image: url }));
    setImageFile(file);
  };

  const canSave = form.name.trim() && form.category && form.viscosity;

const handleSave = async () => {
  // Simple validation to ensure required fields are filled
  if (!form.name.trim() || !form.category || !form.viscosity) {
    alert("Please fill out all required fields marked with an asterisk (*)");
    return;
  }

  try {
    let publicImageUrl = form.image; // fallback to existing or empty string

    // Use the file state we set up earlier
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `products/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      publicImageUrl = urlData.publicUrl;
    }

    // Write all text fields, standard URLs, and checkbox sizes into the database row
    const { data: insertedRows, error: dbError } = await supabase
      .from('products')
      .insert([
        {
          name: form.name,
          viscosity: form.viscosity,
          category: form.category,
          image_url: publicImageUrl,
          sizes: form.sizes,
          msds_link: form.msds,
          tds_link: form.tds,
          is_in_stock: true
        }
      ])
      .select();

    if (dbError) throw dbError;

    alert("Product saved to database successfully!");
    
    // Reset the fields back to clear
    setForm(EMPTY_FORM);
    setImageFile(null);

    // Refresh the local UI list immediately so your dad sees the new entry instantly
    if (insertedRows && insertedRows[0]) {
      const newProduct = insertedRows[0];
      setProducts((prev) => [
        {
          id: newProduct.id,
          name: newProduct.name,
          category: newProduct.category,
          viscosity: newProduct.viscosity,
          image: newProduct.image_url,
          sizes: newProduct.sizes || [],
          msds: newProduct.msds_link || "",
          tds: newProduct.tds_link || "",
          inStock: newProduct.is_in_stock
        },
        ...prev
      ]);
    }

  } catch (error: any) {
    console.error("Save execution error:", error.message);
    alert(`Failed to sync with cloud database: ${error.message}`);
  }
};
  const toggleStockStatus = async (productId: string, currentStatus: boolean) => {
  const newStatus = !currentStatus;

  try {
    // 1. Update the row in the PostgreSQL database
    const { error } = await supabase
      .from('products')
      .update({ is_in_stock: newStatus })
      .eq('id', productId);

    if (error) throw error;

    // 2. Instantly update the local UI so your dad sees the switch flip
    setProducts((prev) => 
      prev.map((product) => 
        product.id === productId ? { ...product, inStock: newStatus } : product
      )
    );

  } catch (error: any) {
    console.error("Stock update failed:", error.message);
    alert(`Could not update stock status: ${error.message}`);
  }
};
  const confirmDelete = () => {
    if (deleteId) setProducts((prev) => prev.filter((p) => p.id !== deleteId));
    setDeleteId(null);
  };

  const Thumb = ({ src, alt }: { src: string; alt: string }) =>
    src ? (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-12 w-12 shrink-0 rounded-md border border-border bg-white object-contain p-1"
      />
    ) : (
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md border border-dashed border-border bg-muted text-muted-foreground">
        <ImageIcon className="h-5 w-5" />
      </span>
    );
    // --- THE GATEKEEPER ---
if (authLoading) {
  return <div className="flex h-screen items-center justify-center">Loading secure admin...</div>;
}

if (!session) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Admin Portal</h2>
          <p className="text-gray-500 mt-2">Sign in to manage catalog inventory.</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="email" 
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            disabled={authLoading}
            className="w-full py-2 px-4 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-md transition-colors"
          >
            {authLoading ? "Verifying..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
// --- END GATEKEEPER ---
  return (
    <AdminShell
      title="Product Catalog Manager"
      subtitle="Add, edit and manage your wholesale inventory"
      actions={
        <div className="flex items-center gap-3">
          <Button variant="accent" size="sm" className="hidden sm:inline-flex" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add New Product
          </Button>

          {/* 👇 Your secure Sign Out button 👇 */}
          <button 
            onClick={() => supabase.auth.signOut()} 
            className="px-4 py-1.5 text-sm font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 transition-colors bg-white"
          >
            Sign Out
          </button>
        </div>
      }
    >
      {/* Top action bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU, category…"
            className="pl-9"
          />
        </div>
        <Button variant="accent" className="sm:hidden" onClick={openAdd}>
          <Plus className="h-4 w-4" /> Add New Product
        </Button>
      </div>

      {/* Table card */}
      <div className="rounded-xl border border-border bg-card shadow-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <span className="inline-flex items-center gap-2 font-display text-base font-600 text-navy">
            <Package className="h-4 w-4" /> Inventory
          </span>
          <span className="text-sm text-muted-foreground">{filtered.length} products</span>
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3 font-600">Product</th>
                <th className="px-5 py-3 font-600">Category</th>
                <th className="px-5 py-3 font-600">Viscosity</th>
                <th className="px-5 py-3 font-600">In stock</th>
                <th className="px-5 py-3 font-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 transition-colors hover:bg-muted/50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Thumb src={p.image} alt={p.name} />
                      <div className="min-w-0">
                        <div className="font-600 text-foreground">{p.name}</div>
                        <div className="font-mono text-xs uppercase text-muted-foreground">{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-foreground">{p.category}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-md bg-secondary px-2 py-1 font-display text-xs font-600 text-navy">
                      {p.viscosity}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Switch checked={p.inStock} onCheckedChange={() => toggleStockStatus(p.id, p.inStock)} />
                      <span className={cn("text-xs font-600", p.inStock ? "text-success" : "text-muted-foreground")}>
                        {p.inStock ? "In stock" : "Out"}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="icon" aria-label="Edit" onClick={() => openEdit(p)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Delete"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteId(p.id)}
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

        {/* Mobile cards */}
        <div className="divide-y divide-border md:hidden">
          {filtered.map((p) => (
            <div key={p.id} className="p-4">
              <div className="flex items-start gap-3">
                <Thumb src={p.image} alt={p.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-600 text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.category} · {p.viscosity}</p>
                    <div className="mt-2 flex items-center gap-2">
                    <Switch checked={p.inStock} onCheckedChange={() => toggleStockStatus(p.id, p.inStock)} />
                    <span className={cn("text-xs font-600", p.inStock ? "text-success" : "text-muted-foreground")}>
                      {p.inStock ? "In stock" : "Out of stock"}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Button variant="outline" size="icon" aria-label="Edit" onClick={() => openEdit(p)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Delete"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteId(p.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="p-12 text-center text-sm text-muted-foreground">No products match your search.</div>
        )}
      </div>

      {/* Add / Edit slide-out */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
          <SheetHeader className="border-b border-border px-6 py-4">
            <SheetTitle className="font-display text-xl font-700 text-navy">
              {editingId ? "Edit Product" : "Add New Product"}
            </SheetTitle>
            <SheetDescription>
              {editingId
                ? "Update the product details below."
                : "Fill in the details to add a product to your catalog."}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="space-y-2">
              <Label htmlFor="p-name">Product Name *</Label>
              <Input
                id="p-name"
                value={form.name}
                maxLength={80}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Premium Blue Heavy Duty"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Viscosity *</Label>
                <Select value={form.viscosity} onValueChange={(v) => setForm((f) => ({ ...f, viscosity: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger>
                  <SelectContent>
                    {VISCOSITIES.map((v) => (
                      <SelectItem key={v} value={v}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Image upload */}
            <div className="space-y-2">
              <Label>Product Image</Label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileRef.current?.click()}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]); }}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors",
                  dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
                )}
              >
                {form.image ? (
                  <div className="flex items-center gap-3">
                    <img src={form.image} alt="preview" className="h-16 w-16 rounded-md border border-border bg-white object-contain p-1" />
                    <div className="text-left">
                      <p className="text-sm font-600 text-foreground">Image selected</p>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setForm((f) => ({ ...f, image: "" })); }}
                        className="mt-1 inline-flex items-center gap-1 text-xs text-destructive hover:underline"
                      >
                        <X className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-primary">
                      <UploadCloud className="h-5 w-5" />
                    </span>
                    <p className="text-sm font-600 text-foreground">Drag & drop or click to upload</p>
                    <p className="text-xs text-muted-foreground">PNG or JPG, up to 20MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Packaging */}
            <div className="space-y-2">
              <Label>Available Packaging Sizes</Label>
              <div className="grid grid-cols-2 gap-2">
                {PACKAGING_OPTIONS.map((size) => {
                  const active = form.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/50",
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-4 w-4 place-items-center rounded border",
                          active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                        )}
                      >
                        {active && <span className="text-[10px] leading-none">✓</span>}
                      </span>
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Document links */}
            <div className="space-y-2">
              <Label htmlFor="p-msds" className="flex items-center gap-1">
                MSDS Link <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </Label>
              <Input
                id="p-msds"
                type="url"
                value={form.msds}
                onChange={(e) => setForm((f) => ({ ...f, msds: e.target.value }))}
                placeholder="https://docs.example.com/msds.pdf"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-tds" className="flex items-center gap-1">
                TDS Link <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </Label>
              <Input
                id="p-tds"
                type="url"
                value={form.tds}
                onChange={(e) => setForm((f) => ({ ...f, tds: e.target.value }))}
                placeholder="https://docs.example.com/tds.pdf"
              />
            </div>
          </div>

          <SheetFooter className="flex-row gap-3 border-t border-border px-6 py-4">
            <Button variant="outline" className="flex-1" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" className="flex-1" disabled={!canSave} onClick={handleSave}>
              Save Product
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the product from your public catalog. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminShell>
  );
}
function setImageFile(arg0: null) {
  throw new Error("Function not implemented.");
}

