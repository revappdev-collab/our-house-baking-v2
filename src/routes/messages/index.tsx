import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AppHeader,
  Avatar,
  Badge,
  EmptyState,
  Pressable,
  ScreenContainer,
  Button,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/utils/format";

export const Route = createFileRoute("/messages/")({
  component: MessagesScreen,
});

function MessagesScreen() {
  const navigate = useNavigate();
  const { threads } = useAppStore();

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Messages" back fallbackTo="/account" />
      <ScreenContainer className="pb-8">
        {threads.length === 0 ? (
          <EmptyState
            title="No messages"
            description="Chat with bakeries about custom cakes and order details."
            action={<Button full onClick={() => navigate({ to: "/explore" })}>Find bakers</Button>}
          />
        ) : (
          <ul>
            {threads.map((t) => (
              <li key={t.id} className="border-b-[0.5px] border-border">
                <Pressable
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                  onClick={() => navigate({ to: "/messages/$id", params: { id: t.id } })}
                >
                  <Avatar name={t.vendorName} size={48} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[16px] font-semibold text-ink">{t.vendorName}</p>
                      <span className="text-[11px] text-muted-foreground">
                        {formatRelativeTime(t.updatedAt)}
                      </span>
                    </div>
                    <p className="truncate text-[13px] text-muted-foreground">
                      {t.orderId ? `Order · ${t.subject.replace(/^Order\s*·\s*/i, "")}` : t.subject}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{t.preview}</p>
                  </div>
                  {t.unreadCount > 0 && <Badge>{t.unreadCount}</Badge>}
                </Pressable>
              </li>
            ))}
          </ul>
        )}
      </ScreenContainer>
    </div>
  );
}
