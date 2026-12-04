import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Phone-width native app frame (iPhone 14/15 ~390, scales 360–430). */
export function AppShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="h-dvh bg-[#1a1410] text-foreground">
      <div
        className={cn(
          "relative mx-auto flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-background shadow-[0_0_0_1px_rgba(43,29,18,0.08)]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
