import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppProvider, useAppStore } from "../lib/store";
import { AppShell } from "../components/AppShell";
import { ToastHost, EmptyState, Button } from "../components/mobile";
import { asset } from "../lib/utils";

function NotFoundComponent() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <EmptyState
        title="Page not found"
        description="This screen doesn’t exist or the link is outdated."
        action={
          <Link to="/home">
            <Button full>Go home</Button>
          </Link>
        }
      />
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <EmptyState
        title="This page didn’t load"
        description="Something went wrong. Try again or head home."
        action={
          <div className="flex flex-col gap-2">
            <Button
              full
              onClick={() => {
                router.invalidate();
                reset();
              }}
            >
              Try again
            </Button>
            <a href="/">
              <Button full variant="secondary">
                Go home
              </Button>
            </a>
          </div>
        }
      />
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      { title: "Our House Baking" },
      {
        name: "description",
        content: "Multi-vendor bakery marketplace — baked with love, delivered to your door.",
      },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "theme-color", content: "#CC9E62" },
      { name: "color-scheme", content: "light only" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: asset("/favicon.png"), type: "image/png" },
      { rel: "icon", href: asset("/logo.png"), type: "image/png", sizes: "any" },
      { rel: "apple-touch-icon", href: asset("/apple-touch-icon.png") },
      { rel: "shortcut icon", href: asset("/favicon.png") },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: "light" }}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AppToaster() {
  const { toasts, dismissToast } = useAppStore();
  return <ToastHost toasts={toasts} onDismiss={dismissToast} />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <AppShell>
          <Outlet />
          <AppToaster />
        </AppShell>
      </AppProvider>
    </QueryClientProvider>
  );
}
