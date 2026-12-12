import React, { useEffect, useState } from "react";
import { Loader2, UserPlus, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/marketplace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function UsersPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("user");
  const [inviting, setInviting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const list = await base44.entities.User.list();
      setUsers(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error(error);
      toast({ title: "Could not load users", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeRole = async (target, role) => {
    setBusyId(target.id);
    try {
      await base44.entities.User.update(target.id, { role });
      toast({ title: `Role updated to ${role}` });
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Could not change the role", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const invite = async (event) => {
    event.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await base44.users.inviteUser(inviteEmail.trim(), inviteRole);
      toast({ title: "Invitation sent", description: `${inviteEmail} was invited as ${inviteRole}.` });
      setInviteEmail("");
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Invitation failed", description: "Check the email address and try again.", variant: "destructive" });
    } finally {
      setInviting(false);
    }
  };

  const filtered = users.filter((item) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      (item.full_name || "").toLowerCase().includes(term) ||
      (item.email || "").toLowerCase().includes(term) ||
      (item.display_name || "").toLowerCase().includes(term)
    );
  });

  return (
    <div>
      <h2 className="font-display text-[20px] text-navy">Users</h2>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">
        Administrator privileges are granted here only. Ordinary accounts cannot promote themselves.
      </p>

      <form onSubmit={invite} className="mt-5 rounded-lg border border-border bg-card p-4">
        <p className="text-[12.5px] font-medium text-navy">Invite a user</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Label htmlFor="invite-email" className="text-[11.5px]">
              Email address
            </Label>
            <Input
              id="invite-email"
              type="email"
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 text-[13px]"
            />
          </div>
          <div className="sm:w-40">
            <Label htmlFor="invite-role" className="text-[11.5px]">
              Role
            </Label>
            <select
              id="invite-role"
              value={inviteRole}
              onChange={(event) => setInviteRole(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
            >
              <option value="user">User</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <Button type="submit" disabled={inviting} className="gap-1.5">
            {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            Invite
          </Button>
        </div>
      </form>

      <div className="mt-5 flex items-center gap-2">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email"
          className="max-w-xs text-[13px]"
        />
        <span className="text-[11.5px] text-muted-foreground">
          {filtered.length} of {users.length}
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="space-y-3 p-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <Users className="mx-auto h-5 w-5 text-navy/25" />
            <p className="mt-2 text-[12.5px] text-muted-foreground">No users match this search.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium text-navy">
                    {item.display_name || item.full_name || "Unnamed user"}
                    {item.id === user?.id ? (
                      <span className="ml-2 text-[10.5px] font-normal text-gold-600">you</span>
                    ) : null}
                  </p>
                  <p className="truncate text-[11.5px] text-muted-foreground">{item.email}</p>
                  <p className="mt-0.5 text-[10.5px] text-muted-foreground/80">
                    Joined {formatDate(item.created_date)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                      item.role === "admin"
                        ? "border-gold-600/40 bg-gold-50 text-gold-600"
                        : "border-border bg-sand/60 text-navy/60"
                    }`}
                  >
                    {item.role || "user"}
                  </span>
                  <select
                    value={item.role || "user"}
                    disabled={item.id === user?.id || busyId === item.id}
                    onChange={(event) => changeRole(item, event.target.value)}
                    aria-label={`Change role for ${item.email}`}
                    className="rounded-md border border-input bg-white px-2 py-1.5 text-[11.5px] text-navy focus:outline-none disabled:opacity-50"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}