"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Menu, User, LogOut, UserCircle } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";


import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";

import { ManagerSidebar } from "@/components/Essential/ManagerSidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ManagerLayout({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
    <SidebarProvider defaultOpen>
      <div className="flex h-screen w-full overflow-hidden bg-neutral-950 font-inter text-white">
        <ManagerSidebar />

        <SidebarInset className="flex min-w-0 flex-1 flex-col bg-neutral-950">
          <header className="sticky top-0 z-40 w-full flex-shrink-0 border-b border-slate-700/50 bg-neutral-950/95 shadow-2xl backdrop-blur-xl">
            <div className="flex w-full items-center justify-between gap-4 px-6 py-4">
              <div className="flex items-center gap-3">
                <SidebarTrigger className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600 bg-slate-800 text-slate-300 shadow-sm transition-all duration-200 hover:bg-slate-700 hover:text-white">
                  <Menu className="h-4 w-4" />
                  <span className="sr-only">Toggle Sidebar</span>
                </SidebarTrigger>

                <div className="h-6 w-px bg-slate-600" />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-gray-300 to-white shadow-lg transition-all duration-200 hover:shadow-white/30 focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-neutral-950"
                  >
                    <User className="h-4 w-4 text-black" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-56 border border-slate-700 bg-neutral-900 text-white shadow-xl"
                >
                  <DropdownMenuLabel className="text-slate-300">
                    My Account
                  </DropdownMenuLabel>

                  <DropdownMenuSeparator className="bg-slate-700" />

                  <DropdownMenuItem asChild>
                    <Link
                      href="/manager/profile"
                      className="flex cursor-pointer items-center hover:bg-slate-800 focus:bg-slate-800"
                    >
                      <UserCircle className="mr-2 h-4 w-4" />
                      <span>View Profile</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="cursor-pointer text-red-400 hover:bg-slate-800 focus:bg-slate-800 focus:text-red-400"
                    onClick={() => signOut({ callbackUrl: "/" })}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-gradient-to-br from-neutral-950 via-neutral-900/50 to-neutral-950">
            <div className="w-full p-3 text-white lg:p-5">
              <div className="w-full rounded-2xl border border-slate-700/30 bg-neutral-950/60 p-2 shadow-lg lg:p-4 lg:px-6">
                {children}
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  </TooltipProvider>
  );
}