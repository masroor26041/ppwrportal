"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { navItems } from "@/config/nav";
import { useState } from "react";

function NavLinks({
  pathname,
  collapsed,
}: {
  pathname: string;
  collapsed: boolean;
}) {
  return (
    <>
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        const link = (
          <Link
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
        return collapsed ? (
          <Tooltip key={item.href}>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ) : (
          <span key={item.href}>{link}</span>
        );
      })}
    </>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "hidden md:flex flex-col border-r bg-card transition-[width] duration-200",
          collapsed ? "w-[72px]" : "w-56"
        )}
      >
        <div className={cn("flex h-14 items-center border-b", collapsed ? "justify-center px-2" : "gap-2 px-3")}>
          <Link href="/import" className={cn("flex shrink-0 items-center overflow-hidden", collapsed ? "justify-center" : "min-w-0")}>
            {collapsed ? (
              <Image
                src="/logo.png"
                alt="Logo"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
            ) : (
              <Image
                src="/logo-full.png"
                alt="ppwrdesk"
                width={140}
                height={36}
                className="h-9 w-auto max-w-[140px] shrink-0 object-contain object-left"
              />
            )}
          </Link>
          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 ml-auto"
              onClick={() => setCollapsed((c) => !c)}
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )}
        </div>
        {collapsed && (
          <div className="flex justify-center py-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Menü ausklappen"
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </div>
        )}
        <nav className="flex-1 space-y-0.5 p-2">
          <NavLinks pathname={pathname} collapsed={collapsed} />
        </nav>
      </aside>
    </TooltipProvider>
  );
}
