/// <reference types="vite/client" />
import type { ReactNode } from "react";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NotFound } from "@/components/NotFound";
import { fetchViewer } from "@/server/fn/public";
import appCss from "@/styles.css?url";

export const Route = createRootRoute({
  // Exposes the signed-in user to every child route's beforeLoad/context.
  beforeLoad: async () => ({ viewer: await fetchViewer() }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "The Carpe Diem Cup — A Tradition Down Under" },
      {
        name: "description",
        content:
          "The most prestigious parody major in golf. Held annually in Australia.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
});

function RootComponent() {
  const { viewer } = Route.useRouteContext();
  return (
    <RootDocument>
      <SiteHeader viewer={viewer} />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-full flex flex-col bg-masters-cream text-masters-green">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
