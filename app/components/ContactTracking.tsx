"use client";

import { useEffect } from "react";
import { installContactTracking } from "../../lib/contact-analytics";

export function ContactTracking() {
  useEffect(() => installContactTracking(document, () => window.gtag, window.location.pathname), []);
  return null;
}
