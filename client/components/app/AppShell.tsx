"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Building2, Check, ChevronsUpDown, LogOut, UserCircle } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { NAV, type NavItem } from "@/components/app/nav";
import { Avatar, RoleBadge, Spinner } from "@/components/app/ui";
import { api } from "@/lib/api";
import { homeFor, ROLE_BASE } from "@/lib/roles";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const { can } = useAuth();
  const collapsed = state === "collapsed" && !isMobile;
  const base = items[0]?.url.split("/").slice(0, 2).join("/");

  return (
    <SidebarMenu className="gap-0.5">
      {items
        .filter((item) => !item.permission || can(item.permission))
        .map((item) => {
          const active = item.url === base ? pathname === item.url : pathname?.startsWith(item.url);
          const Icon = item.icon;
          return (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton
                asChild
                tooltip={collapsed ? item.title : undefined}
                className={cn(
                  "h-8 rounded-md px-2 text-[13px] transition-colors",
                  active ? "bg-violet-500/10 text-zinc-50" : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"
                )}
              >
                <Link href={item.url} onClick={() => isMobile && setOpenMobile(false)} aria-current={active ? "page" : undefined}>
                  <Icon className={cn("h-4 w-4", active ? "text-violet-300" : "text-zinc-500")} />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
    </SidebarMenu>
  );
}

function OrgSwitcher() {
  const { me, switchOrg } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { state, isMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  if (!me) return null;
  const multi = me.memberships.length > 1;

  const header = (
    <div className="flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/logo.png" alt="" className="h-7 w-7 shrink-0 rounded-md object-cover" />
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-100">{me.organisation.name}</p>
          <p className="truncate text-[11px] text-zinc-500">ResolveX · {me.organisation.slug}</p>
        </div>
      )}
      {!collapsed && multi && <ChevronsUpDown className="h-3.5 w-3.5 text-zinc-500" />}
    </div>
  );

  if (!multi) return header;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="w-full rounded-md hover:bg-zinc-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50" aria-label="Switch organisation">
          {header}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 border-zinc-800 bg-zinc-950 text-zinc-100">
        <DropdownMenuLabel className="text-xs text-zinc-500">Organisations</DropdownMenuLabel>
        {me.memberships.map((m) => (
          <DropdownMenuItem
            key={m.org_slug}
            className="cursor-pointer focus:bg-zinc-800"
            onClick={async () => {
              if (m.org_slug === me.organisation.slug) return;
              const next = await switchOrg(m.org_slug);
              if (next) {
                toast.success(`Switched to ${next.organisation.name}`);
                router.push(homeFor(next.role));
              }
            }}
          >
            <Building2 className="mr-2 h-4 w-4 text-zinc-500" />
            <span className="flex-1 truncate">{m.org_name}</span>
            <span className="text-[10px] text-zinc-500">{m.role}</span>
            {m.org_slug === me.organisation.slug && <Check className="ml-2 h-3.5 w-3.5 text-violet-300" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationBell({ base }: { base: string }) {
  const [count, setCount] = useState<number | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    const load = () =>
      api<{ unread_count: number }>("/api/v1/notifications/unread-count/")
        .then((d) => alive && setCount(d.unread_count))
        .catch(() => undefined);
    void load();
    const id = setInterval(load, 30000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    window.addEventListener("rx:notifications", onFocus);
    return () => {
      alive = false;
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("rx:notifications", onFocus);
    };
  }, [pathname]);

  return (
    <Link
      href={`${base}/notifications`}
      className="relative flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"
      aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
    >
      <Bell className="h-4 w-4" />
      {!!count && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-400 px-1 text-[10px] font-semibold text-zinc-950">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

function UserMenu({ base }: { base: string }) {
  const { me, logout } = useAuth();
  const router = useRouter();
  if (!me) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-zinc-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/50" aria-label="Account menu">
          <Avatar name={me.user.name} className="h-7 w-7" />
          <span className="hidden max-w-36 truncate text-sm text-zinc-200 md:block">{me.user.name}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 border-zinc-800 bg-zinc-950 text-zinc-100">
        <DropdownMenuLabel>
          <p className="truncate text-sm font-medium">{me.user.name}</p>
          <p className="truncate text-xs font-normal text-zinc-500">{me.user.email}</p>
          <div className="mt-1.5">
            <RoleBadge role={me.role} />
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-zinc-800" />
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-zinc-800">
          <Link href={`${base}/profile`}>
            <UserCircle className="mr-2 h-4 w-4" /> Profile &amp; security
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer text-red-300 focus:bg-zinc-800 focus:text-red-300"
          onClick={async () => {
            await logout();
            router.replace("/");
          }}
        >
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Authenticated application frame shared by every role area. */
export default function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const { me, loading } = useAuth();
  const router = useRouter();
  const base = ROLE_BASE[role];

  useEffect(() => {
    if (loading) return;
    if (!me) router.replace("/?signin=1");
    else if (me.role !== role) router.replace(homeFor(me.role));
  }, [loading, me, role, router]);

  if (loading || !me || me.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-400">
        <Spinner className="mr-2" /> <span className="text-sm">Loading workspace…</span>
      </div>
    );
  }

  const nav = NAV[role];

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen>
        <Sidebar collapsible="icon" className="border-r border-zinc-800/80">
          <SidebarHeader className="border-b border-zinc-800/80 bg-zinc-950 p-2">
            <OrgSwitcher />
          </SidebarHeader>
          <SidebarContent className="bg-zinc-950 px-1.5">
            <SidebarGroup className="py-3">
              <SidebarGroupContent>
                <NavLinks items={nav.main} />
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-zinc-800/80 bg-zinc-950 px-1.5 py-3">
            <NavLinks items={nav.footer} />
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="min-w-0 bg-zinc-950">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-800/80 bg-zinc-950/85 px-4 backdrop-blur">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-8 w-8 text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100" />
              <span className="hidden text-sm text-zinc-500 sm:inline">{me.organisation.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <NotificationBell base={base} />
              <UserMenu base={base} />
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
