import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDeleteConversation } from "@/hooks/useQueries";
import {
  Clock,
  MessageSquare,
  PlusCircle,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { ConversationSummary } from "../backend.d";

interface SidebarProps {
  conversations: ConversationSummary[];
  activeConversationId: bigint | null;
  onSelectConversation: (id: bigint) => void;
  onNewConversation: () => void;
  onSettingsOpen: () => void;
}

function formatTime(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  const d = new Date(ms);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function Sidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onSettingsOpen,
}: SidebarProps) {
  const [hoveredId, setHoveredId] = useState<bigint | null>(null);
  const { mutateAsync: deleteConvo } = useDeleteConversation();

  const handleDelete = async (e: React.MouseEvent, id: bigint) => {
    e.stopPropagation();
    try {
      await deleteConvo(id);
      toast.success("Conversation deleted");
    } catch {
      toast.error("Failed to delete conversation");
    }
  };

  const sorted = [...conversations].sort((a, b) =>
    Number(b.lastMessageTimestamp - a.lastMessageTimestamp),
  );

  return (
    <aside
      className="flex flex-col h-full w-72 flex-shrink-0"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.18 0.04 240) 0%, oklch(0.15 0.035 240) 100%)",
        borderRight: "1px solid oklch(0.25 0.04 240)",
      }}
    >
      {/* Brand */}
      <div
        className="flex items-center gap-3 px-5 py-5"
        style={{ borderBottom: "1px solid oklch(0.22 0.04 240)" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "oklch(0.55 0.18 258)" }}
        >
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span
          className="text-base font-bold"
          style={{ color: "oklch(0.95 0.01 240)" }}
        >
          Personal AI
        </span>
      </div>

      {/* New Chat */}
      <div className="px-3 py-3">
        <Button
          data-ocid="sidebar.primary_button"
          onClick={onNewConversation}
          className="w-full h-10 gap-2 font-semibold text-sm"
          style={{
            background: "oklch(0.55 0.18 258)",
            color: "white",
            borderRadius: "10px",
          }}
        >
          <PlusCircle className="w-4 h-4" />
          New Chat
        </Button>
      </div>

      {/* History label */}
      <div className="px-5 pb-2">
        <span
          className="text-xs font-semibold uppercase tracking-widest"
          style={{ color: "oklch(0.5 0.02 240)" }}
        >
          History
        </span>
      </div>

      {/* Conversation list */}
      <ScrollArea className="flex-1 sidebar-scroll px-2">
        <div className="space-y-0.5 pb-2">
          <AnimatePresence initial={false}>
            {sorted.length === 0 ? (
              <div
                data-ocid="sidebar.empty_state"
                className="text-center py-8 px-4"
              >
                <MessageSquare
                  className="w-8 h-8 mx-auto mb-2 opacity-30"
                  style={{ color: "oklch(0.7 0.02 240)" }}
                />
                <p className="text-xs" style={{ color: "oklch(0.5 0.02 240)" }}>
                  No conversations yet
                </p>
              </div>
            ) : (
              sorted.map((conv, i) => {
                const isActive = activeConversationId === conv.id;
                const isHovered = hoveredId === conv.id;
                return (
                  <motion.div
                    key={conv.id.toString()}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.15, delay: i * 0.02 }}
                    data-ocid={`sidebar.item.${i + 1}`}
                    className="group relative flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
                    style={{
                      background: isActive
                        ? "oklch(0.25 0.05 240)"
                        : isHovered
                          ? "oklch(0.22 0.04 240)"
                          : "transparent",
                    }}
                    onClick={() => onSelectConversation(conv.id)}
                    onMouseEnter={() => setHoveredId(conv.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <MessageSquare
                      className="w-4 h-4 flex-shrink-0"
                      style={{
                        color: isActive
                          ? "oklch(0.7 0.1 258)"
                          : "oklch(0.5 0.02 240)",
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm truncate font-medium leading-snug"
                        style={{
                          color: isActive
                            ? "oklch(0.95 0.01 240)"
                            : "oklch(0.78 0.02 240)",
                        }}
                      >
                        {conv.title}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Clock
                          className="w-3 h-3"
                          style={{ color: "oklch(0.45 0.02 240)" }}
                        />
                        <span
                          className="text-xs"
                          style={{ color: "oklch(0.45 0.02 240)" }}
                        >
                          {formatTime(conv.lastMessageTimestamp)}
                        </span>
                      </div>
                    </div>
                    {isHovered && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            data-ocid={`sidebar.delete_button.${i + 1}`}
                            onClick={(e) => handleDelete(e, conv.id)}
                            className="p-1 rounded opacity-60 hover:opacity-100 transition-opacity"
                            style={{ color: "oklch(0.65 0.15 20)" }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          Delete conversation
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Bottom */}
      <div
        className="px-3 py-3 space-y-1"
        style={{ borderTop: "1px solid oklch(0.22 0.04 240)" }}
      >
        <button
          type="button"
          data-ocid="sidebar.settings.button"
          onClick={onSettingsOpen}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors hover:bg-white/5"
        >
          <Settings
            className="w-4 h-4"
            style={{ color: "oklch(0.55 0.02 240)" }}
          />
          <span
            className="text-sm font-medium"
            style={{ color: "oklch(0.65 0.02 240)" }}
          >
            Settings
          </span>
        </button>
      </div>
    </aside>
  );
}
