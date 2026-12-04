import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AppHeader,
  Button,
  EmptyState,
  Pressable,
  ScreenContainer,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  component: NotificationsScreen,
});

function NotificationsScreen() {
  const navigate = useNavigate();
  const {
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    removeNotification,
  } = useAppStore();

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader
        title="Notifications"
        back
        fallbackTo="/account"
        right={
          notifications.some((n) => !n.read) ? (
            <Pressable
              className="px-2 text-[15px] font-medium text-brand-pressed"
              onClick={markAllNotificationsRead}
            >
              Read all
            </Pressable>
          ) : undefined
        }
      />
      <ScreenContainer>
        {notifications.length === 0 ? (
          <EmptyState
            title="You’re all caught up"
            description="Order updates and bakery news will land here."
            action={<Button full onClick={() => navigate({ to: "/home" })}>Home</Button>}
          />
        ) : (
          <ul>
            {notifications.map((n) => (
              <li key={n.id} className="border-b-[0.5px] border-border">
                <Pressable
                  className={cn(
                    "flex w-full gap-3 px-4 py-3.5 text-left",
                    !n.read && "bg-brand-tint/40",
                  )}
                  onClick={() => {
                    markNotificationRead(n.id);
                    if (n.href?.startsWith("/orders/")) {
                      navigate({ to: "/orders/$id", params: { id: n.href.split("/").pop()! } });
                    } else if (n.href?.startsWith("/vendors/")) {
                      navigate({ to: "/vendors/$id", params: { id: n.href.split("/").pop()! } });
                    } else if (n.href?.startsWith("/messages/")) {
                      navigate({ to: "/messages/$id", params: { id: n.href.split("/").pop()! } });
                    } else if (n.href === "/loyalty") {
                      navigate({ to: "/loyalty" });
                    } else if (n.href === "/subscriptions") {
                      navigate({ to: "/subscriptions" });
                    } else if (n.href) {
                      navigate({ to: "/home" });
                    }
                  }}
                >
                  <span
                    className={cn(
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                      n.read ? "bg-transparent" : "bg-brand",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[15px] font-semibold text-ink">{n.title}</p>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{n.body}</p>
                    <Pressable
                      className="mt-2 text-[12px] font-medium text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeNotification(n.id);
                      }}
                    >
                      Remove
                    </Pressable>
                  </div>
                </Pressable>
              </li>
            ))}
          </ul>
        )}
      </ScreenContainer>
    </div>
  );
}
