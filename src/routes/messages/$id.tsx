import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  AppHeader,
  Button,
  EmptyState,
  Input,
  ScreenContainer,
  StickyBottomBar,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatRelativeTime } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/messages/$id")({
  component: MessageThreadScreen,
});

function MessageThreadScreen() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { threads, sendThreadMessage } = useAppStore();
  const thread = threads.find((t) => t.id === id);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const messages = thread?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  if (!thread) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
        <AppHeader title="Chat" back fallbackTo="/messages" />
        <EmptyState
          title="Thread not found"
          action={<Button full onClick={() => navigate({ to: "/messages" })}>Inbox</Button>}
        />
      </div>
    );
  }

  const send = () => {
    const body = draft.trim();
    if (!body) return;
    sendThreadMessage(thread.id, body);
    setDraft("");
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader
        title={thread.vendorName}
        back
        fallbackTo="/messages"
        subtitle={thread.subject}
        right={
          thread.orderId ? (
            <Button
              variant="text"
              size="sm"
              onClick={() =>
                navigate({ to: "/orders/$id", params: { id: thread.orderId! } })
              }
            >
              Order
            </Button>
          ) : undefined
        }
      />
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
            placeholder="Message…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
          />
          <Button onClick={send} disabled={!draft.trim()}>
            Send
          </Button>
        </div>
      </StickyBottomBar>
    </div>
  );
}
