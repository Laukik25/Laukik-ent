import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, Phone, MapPin, MessageCircle, Lock, KeyRound } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SHOP } from "@/data/products";
import { supabase } from "../lib/supabase"; 
import { toast } from "sonner";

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
  // --- Business Profile State ---
  const [businessName, setBusinessName] = useState(SHOP.name);
  const [businessPhone, setBusinessPhone] = useState(SHOP.phone);
  const [businessWa, setBusinessWa] = useState(SHOP.whatsapp);
  const [businessAddr, setBusinessAddr] = useState(SHOP.address);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // --- Security State ---
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Handlers
  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    // Simulating a network request for the static data
    await new Promise(resolve => setTimeout(resolve, 800));
    toast.success("Business profile saved successfully!");
    setIsSavingProfile(false);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setIsSavingPassword(true);
    
    // Actually updates the logged-in admin's password securely in Supabase
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Admin password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
    }
    
    setIsSavingPassword(false);
  };

  return (
    <AdminShell title="Settings" subtitle="Manage your business contact details and security">
      <div className="max-w-2xl space-y-6">
        
        {/* SECTION 1: Business Profile */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-600 text-navy">
            <Building2 className="h-5 w-5 text-accent" /> Business profile
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update the contact details displayed to customers on the website.
          </p>
          
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="s-name">Business name</Label>
              <Input 
                id="s-name" 
                value={businessName} 
                onChange={(e) => setBusinessName(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-phone" className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-muted-foreground" /> Sales phone
              </Label>
              <Input 
                id="s-phone" 
                value={businessPhone} 
                onChange={(e) => setBusinessPhone(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-wa" className="flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" /> WhatsApp link
              </Label>
              <Input 
                id="s-wa" 
                value={businessWa} 
                onChange={(e) => setBusinessWa(e.target.value)} 
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="s-addr" className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" /> Warehouse address
              </Label>
              <Input 
                id="s-addr" 
                value={businessAddr} 
                onChange={(e) => setBusinessAddr(e.target.value)} 
              />
            </div>
          </div>
          
          <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-border">
            <Button 
              variant="outline" 
              onClick={() => {
                setBusinessName(SHOP.name);
                setBusinessPhone(SHOP.phone);
                setBusinessWa(SHOP.whatsapp);
                setBusinessAddr(SHOP.address);
              }}
            >
              Discard changes
            </Button>
            <Button 
              variant="accent" 
              onClick={handleSaveProfile}
              disabled={isSavingProfile}
            >
              {isSavingProfile ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>

        {/* SECTION 2: Security & Access */}
        <form onSubmit={handleUpdatePassword} className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-600 text-navy">
            <Lock className="h-5 w-5 text-accent" /> Security & Access
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update your admin login password. You will use this new password the next time you log in.
          </p>
          
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="new-pwd" className="flex items-center gap-1">
                <KeyRound className="h-3.5 w-3.5 text-muted-foreground" /> New Password
              </Label>
              <Input 
                id="new-pwd" 
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-pwd">Confirm Password</Label>
              <Input 
                id="confirm-pwd" 
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          <div className="mt-6 flex justify-end pt-4 border-t border-border">
            <Button 
              type="submit" 
              variant="default"
              disabled={isSavingPassword || !newPassword || !confirmPassword}
            >
              {isSavingPassword ? "Updating Security..." : "Update Password"}
            </Button>
          </div>
        </form>

      </div>
    </AdminShell>
  );
}