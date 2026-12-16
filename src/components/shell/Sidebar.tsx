"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, ChevronsUpDown, LogOut, Settings } from "lucide-react";
import {
  NAV_GROUPS,
  PRIVATE_NAV_GROUPS,
  WORKSPACES,
  workspaceFor,
  type NavCounts,
  type NavItem,
} from "@/lib/nav";
import { signOut } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";
import type { ShellUser } from "./types";

function initialsOf(user: ShellUser) {
  const source = user.fullName?.trim() || user.email;
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}

export function isActive(item: NavItem, pathname: string) {
  return item.href === "/" || item.href === "/private"
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(item.href + "/");
}

/*
  Which groups are folded, kept in this browser.

  A group folded away stays folded across pages and visits, which is the point of
  folding it: somebody who never opens Tools should not have to put it away every day.
  It belongs to one person in one browser and nothing else reads it, so local storage
  is the right size of place — and every read and write is wrapped, because storage
  can be missing or refuse, and a sidebar must not break over a preference.

  Read through `useSyncExternalStore` so the server and the first paint agree (nothing
  folded) and the stored answer arrives straight after, without an effect setting
  state.
*/
const FOLD_KEY = "zv-nav-folded";
const foldListeners = new Set<() => void>();

function readFolded(): string {
  try {
    return window.localStorage.getItem(FOLD_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeFolded(labels: string[]) {
  try {
    window.localStorage.setItem(FOLD_KEY, labels.join("|"));
  } catch {
    /* A preference that cannot be kept is a preference forgotten, not an error. */
  }
  foldListeners.forEach((l) => l());
}

function subscribeFolded(cb: () => void) {
  foldListeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    foldListeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * The sidebar: two halves, each a few short groups named for a stage of the work.
 *
 * A group can be folded to its name. The group holding the screen you are on is never
 * folded, whatever was stored — a sidebar that hides where you are is lying about it.
 * Settings and signing out are about the account, not the work, so they sit in a menu
 * on the account row at the foot instead of taking a line in the list.
 */
export function Sidebar({
  user,
  counts,
  hidden = [],
  onNavigate,
}: {
  user: ShellUser;
  counts: NavCounts;
  hidden?: string[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const workspace = workspaceFor(pathname);
  const groups = (workspace === "private" ? PRIVATE_NAV_GROUPS : NAV_GROUPS)
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => !item.moduleKey || !hidden.includes(item.moduleKey)),
    }))
    .filter((g) => g.items.length > 0);
  /* The private half is a module like any other, and a hidden one is not offered. */
  const halves = WORKSPACES.filter((w) => w.key !== "private" || !hidden.includes("private"));

  const storedFolded = useSyncExternalStore(subscribeFolded, readFolded, () => "");
  const folded = new Set(storedFolded.split("|").filter(Boolean));

  function toggle(label: string) {
    const next = new Set(folded);
    if (next.has(label)) next.delete(label);
    else next.add(label);
    writeFolded([...next]);
  }

  return (
    <aside className="flex h-screen flex-col border-r border-line bg-sidebar lg:sticky lg:top-0">
      <div className="zv-brand flex items-center gap-2 px-5 pb-3 pt-5">
        <div className="zv-mark flex h-7 w-7 items-center justify-center rounded-ctrl bg-gold text-on-gold">
          <span className="font-display text-[15px] font-extrabold">Z</span>
        </div>
        <span className="font-display text-[17px] font-extrabold tracking-[-0.4px] text-ink">
          Zevern
        </span>
      </div>

      {/*
        Workspace switch — the app has two halves and only one is ever open. One half is
        not a switch, so with the private side turned off it is not drawn at all.
      */}
      {halves.length > 1 && (
        <div className="zv-seg mx-3">
          {halves.map((w) => {
            const active = workspace === w.key;
            return (
              <Link
                key={w.key}
                href={w.href}
                onClick={onNavigate}
                aria-current={active ? "true" : undefined}
                className={cn(active && "is-on")}
              >
                {w.label}
              </Link>
            );
          })}
        </div>
      )}

      <nav className="zv-nav-list flex-1 overflow-y-auto px-3 pb-3" aria-label="Main">
        {groups.map((group) => {
          const holdsCurrent = group.items.some((i) => isActive(i, pathname));
          const open = !group.label || holdsCurrent || !folded.has(group.label);
          const total = group.items.reduce(
            (sum, i) => sum + (i.countKey ? (counts[i.countKey] ?? 0) : 0),
            0,
          );
          return (
            <div key={group.label ?? "top"} className={cn(group.label && "mt-3")}>
              {group.label && (
                <button
                  type="button"
                  onClick={() => toggle(group.label!)}
                  disabled={holdsCurrent}
                  aria-expanded={open}
                  className="zv-nav-group group flex w-full items-center gap-1.5 rounded-ctrl px-3 py-1 text-left disabled:cursor-default"
                >
                  <span className="flex-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-faint group-hover:text-muted">
                    {group.label}
                  </span>
                  {!open && total > 0 && (
                    <span className="mono text-[10.5px] text-faint">{total}</span>
                  )}
                  {!holdsCurrent && (
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-faint opacity-0 transition-[transform,opacity] group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100",
                        !open && "-rotate-90 opacity-100",
                      )}
                    />
                  )}
                </button>
              )}
              {open && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = isActive(item, pathname);
                    const Icon = item.icon;
                    const count = item.countKey ? counts[item.countKey] : undefined;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "zv-nav-item flex items-center gap-3 rounded-ctrl px-3 py-1.5 text-[13.5px] font-semibold",
                          active ? "text-gold" : "text-muted hover:text-ink",
                        )}
                      >
                        <span className="zv-icon-tile">
                          <Icon className="zv-nav-icon h-4 w-4" strokeWidth={2} />
                        </span>
                        <span className="flex-1 truncate">{item.label}</span>
                        {typeof count === "number" && count > 0 && (
                          <span className="zv-nav-count mono text-[11px] text-faint">{count}</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <AccountMenu user={user} pathname={pathname} onNavigate={onNavigate} />
    </aside>
  );
}

/**
 * The account row, and the menu it opens: Settings and Sign out.
 *
 * Signing out used to be a bare icon on this row, one stray press from the end of the
 * session. Behind the menu it is two presses, and the menu has room for the one other
 * thing that belongs to the account rather than the work.
 */
function AccountMenu({
  user,
  pathname,
  onNavigate,
}: {
  user: ShellUser;
  pathname: string;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const onSettings = pathname === "/settings" || pathname.startsWith("/settings/");

  return (
    <div ref={box} className="relative border-t border-line p-3">
      {open && (
        <div
          role="menu"
          className="absolute inset-x-3 bottom-[calc(100%-4px)] z-10 rounded-card border border-line bg-surface p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
        >
          <Link
            role="menuitem"
            href="/settings"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className={cn(
              "flex items-center gap-2.5 rounded-ctrl px-2.5 py-2 text-[13px] font-semibold hover:bg-white/[0.05]",
              onSettings ? "text-gold" : "text-ink",
            )}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <form action={signOut}>
            <button
              role="menuitem"
              type="submit"
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-ctrl px-2.5 py-2 text-left text-[13px] font-semibold text-muted hover:bg-danger-bg hover:text-danger"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center gap-3 rounded-ctrl px-2 py-1.5 text-left transition-colors hover:bg-white/[0.04]",
          (open || onSettings) && "bg-white/[0.04]",
        )}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/15 text-[12px] font-bold uppercase text-gold">
          {initialsOf(user)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold text-ink">
            {user.fullName ?? "Account"}
          </span>
          <span className="mono block truncate text-[11px] text-muted">{user.email}</span>
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-faint" />
      </button>
    </div>
  );
}
