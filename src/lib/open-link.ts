type Router = { push: (href: string) => void };

/** Opens a link from a keyboard handler: in-app routes, mailto, or a new tab. */
export function openLink(href: string, router: Router) {
  if (href.startsWith("/")) return router.push(href);
  if (href.startsWith("mailto:")) return void (window.location.href = href);

  // Firefox-based browsers (Zen) block window.open from keydown handlers.
  // Omit "noopener" so we can detect the block, then clear opener manually.
  const win = window.open(href, "_blank");
  if (win) win.opener = null;
  else window.location.href = href;
}
