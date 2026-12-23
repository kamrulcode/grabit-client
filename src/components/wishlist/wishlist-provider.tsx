"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { wishlistService } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

interface State {
  /** Whose list this is; another account never sees it. */
  owner: string | null;
  saved: Set<string>;
  /** Changes made in this tab, which win over anything loaded earlier. */
  changes: Map<string, boolean>;
}

interface Wishlist {
  /** `forbidden` is an admin account, which has no wishlist. */
  access: "loading" | "guest" | "allowed" | "forbidden";
  isSaved: (listingId: string) => boolean;
  /** True once removed in this tab, even before a page re-reads the list. */
  isRemoved: (listingId: string) => boolean;
  /** Shows the change at once and undoes it if the API refuses. */
  set: (listingId: string, saved: boolean) => Promise<void>;
}

const WishlistContext = createContext<Wishlist | null>(null);

function empty(owner: string | null): State {
  return { owner, saved: new Set(), changes: new Map() };
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const role = session?.user.role;
  const userId = session?.user.id ?? null;
  const allowed = role === "user" || role === "seller";

  const [state, setState] = useState<State>(() => empty(null));
  const busy = useRef(new Set<string>());
  const mine = state.owner === userId ? state : empty(userId);

  function update(owner: string | null, change: (current: State) => Partial<State>) {
    setState((current) => {
      const base = current.owner === owner ? current : empty(owner);
      return { ...base, ...change(base) };
    });
  }

  useEffect(() => {
    if (!userId || !allowed) return;
    let active = true;

    wishlistService
      .list()
      .then((items) => {
        if (!active) return;
        setState((current) => ({
          ...(current.owner === userId ? current : empty(userId)),
          saved: new Set(items.map((item) => item.listing.id)),
        }));
      })
      // Hearts stay empty; saving again is harmless.
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [userId, allowed]);

  const value: Wishlist = {
    access: allowed ? "allowed" : userId ? "forbidden" : isPending ? "loading" : "guest",
    isSaved: (id) => mine.changes.get(id) ?? mine.saved.has(id),
    isRemoved: (id) => mine.changes.get(id) === false,
    async set(id, saved) {
      if (busy.current.has(id)) return;
      busy.current.add(id);
      const record = (value: boolean) =>
        update(userId, (current) => ({ changes: new Map(current.changes).set(id, value) }));

      record(saved);
      try {
        await (saved ? wishlistService.save(id) : wishlistService.remove(id));
      } catch (error) {
        record(!saved);
        throw error;
      } finally {
        busy.current.delete(id);
      }
    },
  };

  return <WishlistContext value={value}>{children}</WishlistContext>;
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist needs a WishlistProvider.");
  return value;
}
