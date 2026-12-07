// GA4 enquiry-intent events. Only the page path is sent: never a phone number,
// field value or other personal detail. Accepted enquiries are tracked
// separately, after the form provider confirms them.

type Gtag = (...args: unknown[]) => void;
type Listenable = Pick<EventTarget, "addEventListener" | "removeEventListener">;

function matches(event: Event, selector: string): boolean {
  const element = event.target as Element | null;
  return Boolean(element?.closest?.(selector));
}

export function installContactTracking(target: Listenable, getGtag: () => Gtag | undefined, pagePath: string): () => void {
  let formStarted = false;
  const send = (name: string) => getGtag()?.("event", name, { page_path: pagePath });
  const onClick = (event: Event) => {
    if (matches(event, 'a[href^="tel:"]')) send("phone_click");
  };
  const onFocus = (event: Event) => {
    if (formStarted || !matches(event, "form.quote-form")) return;
    formStarted = true;
    send("quote_form_start");
  };
  target.addEventListener("click", onClick);
  target.addEventListener("focusin", onFocus);
  return () => {
    target.removeEventListener("click", onClick);
    target.removeEventListener("focusin", onFocus);
  };
}
