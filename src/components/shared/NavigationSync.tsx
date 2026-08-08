"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { useApp, PATH_VIEWS, VIEW_PATHS } from "@/lib/store";

// ============================================================================
// Bridges the Zustand `view` field to real Next.js routes. Every route has
// its own page.tsx (so refresh/deep-link/SSR work), and each of those pages
// sets `view` to match itself on mount. This component is the other
// direction: whenever `view` changes via go()/selectUser()/logout()/etc.,
// push the matching URL so the address bar and browser history stay in
// sync — replaces the old catch-all route's manual history.pushState hack.
// ============================================================================
export function NavigationSync() {
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    const unsub = useApp.subscribe((state, prevState) => {
      if (state.view !== prevState.view) {
        const target = VIEW_PATHS[state.view];
        // Detail pages (e.g. /techniques/[id], /match/[id]) call useSyncView
        // with their section's ViewId so nav highlighting stays correct, but
        // that must not bounce a deep-linked/hard-refreshed sub-route back to
        // the section's list page — only push when we're not already
        // somewhere under that section.
        const current = window.location.pathname;
        if (target && current !== target && !current.startsWith(`${target}/`)) {
          router.push(target);
        }
      }
    });
    return unsub;
  }, [router]);

  // If someone lands on an unknown path, keep `view` honest.
  React.useEffect(() => {
    const viewFromUrl = PATH_VIEWS[pathname];
    if (viewFromUrl && useApp.getState().view !== viewFromUrl) {
      useApp.setState({ view: viewFromUrl });
    }
  }, [pathname]);

  return null;
}
