"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { MOBILE_TABS, NAV_ITEMS, PRIVATE_NAV_ITEMS, workspaceFor } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { isActive } from "./Sidebar";

/**
 * The bar along the bottom of a phone: four screens and More.
 *
 * Which four is a preference list per half, filtered by the modules this account has
 * on — a hidden module must not come back through the bottom bar — and cut to four.
 * More opens the same grouped sidebar the desk shows, so there is one list of places,
 * not two that drift.
 */
export function MobileTabBar({ hidden, onMore }: { hidden: string[]; onMore: () => void }) {
  const pathname = usePathname();
  const workspace = workspaceFor(pathname);
  const pool = workspace === "private" ? PRIVATE_NAV_ITEMS : NAV_ITEMS;
  const tabs = MOBILE_TABS[workspace]
    .map((href) => pool.find((i) => i.href === href))
    .filter((i): i is NonNullable<typeof i> => !!i && (!i.moduleKey || !hidden.includes(i.moduleKey)))
    .slice(0, 4);
  const onTab = tabs.some((t) => isActive(t, pathname));

  return (
    <nav
      aria-label="Main"
      className="zv-tabbar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-base/95 backdrop-blur lg:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map((t) => {
          const active = isActive(t, pathname);
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-0 flex-col items-center gap-1 pb-1.5 pt-2.5 text-[10.5px] font-semibold",
                active ? "text-gold" : "text-muted",
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 2} />
              <span className="max-w-full truncate px-1">{t.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={onMore}
          className={cn(
            "flex min-w-0 flex-col items-center gap-1 pb-1.5 pt-2.5 text-[10.5px] font-semibold",
            onTab ? "text-muted" : "text-gold",
          )}
        >
          <Menu className="h-5 w-5" strokeWidth={2} />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}
