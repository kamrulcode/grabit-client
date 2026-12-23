"use client";

import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { MessageCircle } from "lucide-react";

import { AssistantPanel } from "@/components/ai/assistant-panel";
import { useAssistant } from "@/components/ai/use-assistant";
import { useSession } from "@/lib/auth-client";

/**
 * Starts a fresh conversation when a signed-in user signs out, so the next
 * person on this browser can't read it. A guest who logs in keeps theirs.
 */
export function AssistantLauncher() {
  const userId = useSession().data?.user.id ?? null;
  const [seen, setSeen] = useState({ userId, chat: 0 });

  if (userId !== seen.userId) {
    setSeen({ userId, chat: seen.userId ? seen.chat + 1 : seen.chat });
  }

  return <Assistant key={seen.chat} />;
}

/**
 * The floating assistant on every public page (docs/12 §6): full screen on a
 * phone, docked bottom-right above that. Left out of the dashboard.
 */
function Assistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const assistant = useAssistant();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  if (pathname.startsWith("/dashboard")) return null;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={setOpen}
      modal="trap-focus"
      disablePointerDismissal
    >
      {/* Lifted while the listing page's sticky buy bar is on screen. */}
      <Dialog.Trigger
        aria-label="Open Grabit Assistant"
        className="fixed right-6 bottom-6 z-40 grid size-14 place-items-center rounded-full border border-band-foreground/20 bg-band text-band-foreground shadow-lg transition-[bottom,transform] hover:scale-105 max-lg:[body:has([data-grab-bar]:not([inert]))_&]:bottom-24"
      >
        <MessageCircle className="size-6" aria-hidden="true" />
        <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full bg-brand" aria-hidden="true" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Popup
          initialFocus={inputRef}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-paper transition-[opacity,translate] duration-200 data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0 md:inset-auto md:right-6 md:bottom-6 md:h-[600px] md:max-h-[calc(100dvh-3rem)] md:w-[380px] md:rounded-lg md:border md:border-line md:shadow-lg lg:w-[420px]"
        >
          <AssistantPanel
            assistant={assistant}
            inputRef={inputRef}
            onNavigate={() => {
              // The full-screen sheet would hide the page just opened.
              if (window.matchMedia("(max-width: 767px)").matches) setOpen(false);
            }}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
