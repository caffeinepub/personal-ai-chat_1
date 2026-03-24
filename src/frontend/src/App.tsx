import { ApiKeySetup } from "@/components/ApiKeySetup";
import { ChatArea } from "@/components/ChatArea";
import { SettingsModal } from "@/components/SettingsModal";
import { Sidebar } from "@/components/Sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useConversations, useIsApiKeySet } from "@/hooks/useQueries";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useState } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

function AppInner() {
  const { data: isApiKeySet, isLoading: checkingKey } = useIsApiKeySet();
  const { data: conversations = [], isLoading: convsLoading } =
    useConversations();

  const [activeConversationId, setActiveConversationId] = useState<
    bigint | null
  >(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleNewConversation = () => {
    setActiveConversationId(null);
  };

  if (checkingKey || convsLoading) {
    return (
      <div className="flex h-screen">
        <div
          className="w-72 flex-shrink-0 p-4 space-y-3"
          style={{ background: "oklch(0.18 0.04 240)" }}
        >
          <Skeleton
            className="h-10 w-full rounded-xl"
            style={{ background: "oklch(0.22 0.04 240)" }}
          />
          <Skeleton
            className="h-8 w-full rounded-lg"
            style={{ background: "oklch(0.22 0.04 240)" }}
          />
          {[1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              className="h-12 w-full rounded-lg"
              style={{ background: "oklch(0.22 0.04 240)" }}
            />
          ))}
        </div>
        <div
          data-ocid="app.loading_state"
          className="flex-1 flex items-center justify-center"
          style={{ background: "oklch(0.976 0.005 240)" }}
        >
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-2.5 h-2.5 rounded-full block"
                style={{
                  background: "oklch(0.55 0.18 258)",
                  animation: "typing-dot 1.2s ease-in-out infinite",
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!isApiKeySet) {
    return <ApiKeySetup />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex h-screen overflow-hidden"
    >
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={setActiveConversationId}
        onNewConversation={handleNewConversation}
        onSettingsOpen={() => setSettingsOpen(true)}
      />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <ChatArea
          activeConversationId={activeConversationId}
          conversations={conversations}
          onConversationCreated={(id) => setActiveConversationId(id)}
        />
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </motion.div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppInner />
        <Toaster position="top-right" richColors />
        <footer
          className="fixed bottom-2 right-4 text-xs"
          style={{ color: "oklch(0.65 0.01 240)", zIndex: 50 }}
        >
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:opacity-80"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </footer>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
