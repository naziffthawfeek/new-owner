import React from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  Building2,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ShieldCheck,
  User,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const ACCOUNT_LINKS = [
  { label: "My profile", to: "/profile", icon: User },
  { label: "My dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "My listings", to: "/dashboard/listings", icon: Building2 },
  { label: "Saved businesses", to: "/dashboard/saved", icon: Bookmark },
  { label: "Messages", to: "/dashboard/inquiries", icon: MessageSquare },
  { label: "Account settings", to: "/dashboard/settings", icon: UserCog },
];

export default function UserMenu() {
  const { user, logout } = useAuth();
  const name = user?.display_name || user?.full_name || "Account";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="flex items-center gap-2 rounded-full border border-border bg-white py-1 pl-1 pr-1 transition hover:border-navy/25 sm:pr-3"
        >
          <ProfileAvatar src={user?.avatar_url} name={name} size="sm" />
          <span className="hidden max-w-[110px] truncate text-[13px] font-medium text-navy sm:inline">
            {name}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <div className="px-2 pb-2 pt-1">
          <p className="truncate text-[13px] font-medium text-navy">{name}</p>
          <p className="truncate text-[11.5px] text-muted-foreground">
            {user?.username ? `@${user.username}` : user?.email}
          </p>
        </div>
        <DropdownMenuSeparator />
        {ACCOUNT_LINKS.map((item) => (
          <DropdownMenuItem key={item.to} asChild>
            <Link to={item.to} className="cursor-pointer">
              <item.icon className="mr-2 h-4 w-4" strokeWidth={1.6} /> {item.label}
            </Link>
          </DropdownMenuItem>
        ))}
        {user?.role === "admin" ? (
          <DropdownMenuItem asChild>
            <Link to="/admin" className="cursor-pointer">
              <ShieldCheck className="mr-2 h-4 w-4" strokeWidth={1.6} /> Admin console
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => logout()}
          className="cursor-pointer text-rose-700 focus:text-rose-700"
        >
          <LogOut className="mr-2 h-4 w-4" strokeWidth={1.6} /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}