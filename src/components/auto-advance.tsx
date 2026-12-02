"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Progressive enhancement for LoadMore: an invisible sentinel that soft-navigates
 * to the next page (bumping the limit param) when it scrolls near the viewport,
 * so the list grows as you scroll instead of on a click. The LoadMore button
 * stays rendered as the no-JS fallback and the keyboard/explicit control.
 *
 * Fires once per `query` and re-arms when a new page renders a new one, so a
 * single scroll past the sentinel can't stack navigations. rootMargin preloads
 * the next page before the reader reaches the bottom.
 */
export function AutoAdvance({ query }: { query: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const fired = useRef<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && fired.current !== query) {
          fired.current = query;
          router.push(`${pathname}?${query}`, { scroll: false });
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [query, pathname, router]);

  return <div ref={ref} aria-hidden="true" className="h-px w-full" />;
}
