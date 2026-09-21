import { createRootRoute, HeadContent, Link, Outlet, Scripts } from "@tanstack/react-router";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { AppShell } from "@/components/app-shell";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";

const APP_NAME = "Honesty Above All Else";

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="kicker">Missing page</p>
      <h1 className="mt-3 font-display text-3xl tracking-tight">This desk has no such room.</h1>
      <p className="mt-3 text-sm text-muted">
        Honesty is open source from The Christman AI Project. The page you opened is not on the
        board. Desk, Bench, Ledger, Wire, AIs, People, Reports, Station, and Conductor are.
      </p>
      <p className="mt-6">
        <Link to="/" className="text-accent underline underline-offset-4">
          Back to the desk
        </Link>
      </p>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "theme-color", content: "#0b0907" },
      {
        name: "description",
        content:
          "communications ledger for the home station — mail, calls, texts, meetings, GitHub — kept without spin. Given away. No paywall.",
      },
      // Honesty's own share card. These are static tags this app writes about
      // itself. They replace a platform plugin that rewrote the head of every
      // document it served and injected a remote script along with them; the
      // card is worth keeping, the injector was not. Nothing here is fetched,
      // computed at request time, or served from a host this app does not own.
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:title", content: APP_NAME },
      {
        property: "og:description",
        content:
          "communications ledger for the home station — mail, calls, texts, meetings, GitHub — kept without spin. Given away. No paywall.",
      },
      { property: "og:image", content: "/og.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: APP_NAME },
      {
        name: "twitter:description",
        content: "The record, without spin. Yours. No paywall.",
      },
      { name: "twitter:image", content: "/og.jpg" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;0,6..72,500;1,6..72,400&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      // No manifest and no apple-touch-icon. Both pointed at /__grok/, served
      // by the platform middleware that has been removed. A link to something
      // that is not there is a 404 on every page load.
    ],
  }),
  notFoundComponent: NotFoundPage,
  component: () => (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AppShell>
          <Outlet />
        </AppShell>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            className: "font-sans bg-surface text-fg border border-border",
          }}
        />
        <Scripts />
      </body>
    </html>
  ),
});
