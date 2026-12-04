import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  AppHeader,
  AppImage,
  Button,
  EmptyState,
  Input,
  ScreenContainer,
  StickyBottomBar,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/orders/$id/chat")({
  component: OrderChatScreen,
});

function shortOrderId(id: string) {
  if (id.length <= 18) return id;
  return `…${id.slice(-14)}`;
}

function OrderChatScreen() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { orders, ensureOrderThread, sendThreadMessage, threads } = useAppStore();
  const order = orders.find((o) => o.id === id);
  const [draft, setDraft] = useState("");
  const [threadId, setThreadId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!order) return;
    const tid = ensureOrderThread(order);
    setThreadId(tid);
  }, [order, ensureOrderThread]);

  const thread = threadId ? threads.find((t) => t.id === threadId) : undefined;
  const messages = thread?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  if (!order) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
        <AppHeader title="Order chat" back fallbackTo="/orders" />
        <EmptyState
          title="Order not found"
          action={
            <Button full onClick={() => navigate({ to: "/orders" })}>
              All orders
            </Button>
          }
        />
      </div>
    );
  }

  const lead = order.items[0];

  const send = () => {
    const body = draft.trim();
    if (!body || !threadId) return;
    sendThreadMessage(threadId, body);
    setDraft("");
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader
        title={order.vendorName}
        back
        fallbackTo="/orders"
        onBack={() => navigate({ to: "/orders/$id", params: { id: order.id } })}
        subtitle={`Order ${shortOrderId(order.id)}`}
      />

      <div className="shrink-0 border-b-[0.5px] border-border bg-muted/40 px-4 py-2.5">
        <button
          type="button"
          className="flex w-full items-center gap-3 text-left"
          onClick={() => navigate({ to: "/orders/$id", params: { id: order.id } })}
        >
          <AppImage
            src={lead?.image}
            id={lead?.productId}
            name={lead?.name}
            alt={lead?.name ?? ""}
            className="h-11 w-11 shrink-0 rounded-xl object-cover bg-muted"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-ink">
              {lead?.name ?? "Order items"}
              {order.items.length > 1 ? ` +${order.items.length - 1}` : ""}
            </p>
            <p className="truncate text-[12px] text-muted-foreground">
              Chat with the bakery about timing, allergies, or delivery
            </p>
          </div>
        </button>
      </div>

      <ScreenContainer className="pb-28 px-4">
        <div className="space-y-3 py-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn("flex", m.sender === "user" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug",
                  m.sender === "user"
                    ? "rounded-br-md bg-brand text-ink"
                    : "rounded-bl-md bg-muted text-ink",
                )}
              >
                <p>{m.body}</p>
                <p
                  className={cn(
                    "mt-1 text-[10px]",
                    m.sender === "user" ? "text-ink/60" : "text-muted-foreground",
                  )}
                >
                  {formatRelativeTime(m.createdAt)}
                </p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScreenContainer>

      <StickyBottomBar>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Message the bakery…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
          />
          <Button onClick={send} disabled={!draft.trim() || !threadId}>
            Send
          </Button>
        </div>
      </StickyBottomBar>
    </div>
  );
}
