/**
 * A wa.me link, as this visitor should open it. On a computer wa.me stops at a page of WhatsApp's own
 * that asks for the app or WhatsApp Web, so a computer goes straight to WhatsApp Web, at the address
 * that page's own button uses (16 Dec 2026, the client's request). Someone not signed in there sees
 * WhatsApp's QR code. Phones and tablets keep wa.me, which opens the app.
 *
 * Browser only, at the moment of the press: the page's own links stay wa.me.
 */
export function forThisDevice(href: string) {
  const computer =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches && !/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);
  if (!computer) return href;
  const url = new URL(href);
  const text = url.searchParams.get("text");
  return `https://web.whatsapp.com/send/?phone=${url.pathname.slice(1)}${text ? `&text=${encodeURIComponent(text)}` : ""}`;
}
