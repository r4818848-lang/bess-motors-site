"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { fireGaPageView } from "@/lib/gtag";

/** page_view on in-app navigation (initial page_view is handled by GA script config) */
export function GoogleAnalyticsPageView() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useEffect(() => {
    // Configuration supplies the first page view when the first public
    // screen is reached. Ignore effect replays and private routes.
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (document.getElementById("bess-google-gtag-loader")) fireGaPageView(pathname);
  }, [pathname]);

  return null;
}

