import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateConversation,
  useMessages,
  useSendMessage,
  useSettings,
} from "@/hooks/useQueries";
import { AlertCircle, Send, Sparkles, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import type { ConversationSummary } from "../backend.d";
import { WelcomeScreen } from "./WelcomeScreen";

interface ChatAreaProps {
  activeConversationId: bigint | null;
  conversations: ConversationSummary[];
  onConversationCreated: (id: bigint) => void;
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-3 mb-4">
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{ background: "oklch(0.55 0.18 258)" }}
      >
        <Sparkles className="w-4 h-4 text-white" />
      </div>
      <div
        className="px-4 py-3 rounded-2xl rounded-bl-sm"
        style={{ background: "oklch(0.935 0.005 240)" }}
      >
        <div className="flex gap-1.5 items-center h-4">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full block"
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

function MessageBubble({
  role,
  content,
  timestamp,
}: { role: string; content: string; timestamp: bigint }) {
  const isUser = role === "user";
  const time = new Date(Number(timestamp / 1_000_000n));
  const timeStr = time.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex items-end gap-3 mb-4 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
        style={{
          background: isUser ? "oklch(0.35 0.05 240)" : "oklch(0.55 0.18 258)",
        }}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Sparkles className="w-4 h-4 text-white" />
        )}
      </div>

      <div
        className={`flex flex-col max-w-[70%] ${isUser ? "items-end" : "items-start"}`}
      >
        <div
          className="px-4 py-3 text-sm leading-relaxed"
          style={{
            background: isUser
              ? "oklch(0.55 0.18 258)"
              : "oklch(0.935 0.005 240)",
            color: isUser ? "white" : "oklch(0.18 0.02 240)",
            borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          }}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{content}</p>
          ) : (
            <div className="prose prose-sm max-w-none break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          )}
        </div>
        <span
          className="text-xs mt-1 px-1"
          style={{ color: "oklch(0.65 0.01 240)" }}
        >
          {timeStr}
        </span>
      </div>
    </motion.div>
  );
}

export function ChatArea({
  activeConversationId,
  conversations,
  onConversationCreated,
}: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: messages = [], isError } = useMessages(activeConversationId);
  const { data: settings } = useSettings();
  const { mutateAsync: sendMessage } = useSendMessage();
  const { mutateAsync: createConversation } = useCreateConversation();

  const activeConvo = conversations.find((c) => c.id === activeConversationId);
  const msgCount = messages.length;

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll side-effect
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgCount, isThinking]);

  const handleSend = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || isThinking) return;

    setInput("");
    setIsThinking(true);

    try {
      let convId = activeConversationId;
      if (!convId) {
        const title = msg.slice(0, 50) + (msg.length > 50 ? "..." : "");
        convId = await createConversation(title);
        onConversationCreated(convId);
      }

      const finalConvId = convId;
      await sendMessage({
        conversationId: finalConvId,
        userMessage: msg,
        model: settings?.modelPreference ?? "llama3-8b-8192",
      });
    } catch (err: any) {
      const errMsg = err?.message?.includes("API")
        ? "Groq API error. Check your key in Settings."
        : "Failed to send message.";
      toast.error(errMsg);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const showWelcome = !activeConversationId || messages.length === 0;

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full">
      {/* Header */}
      <header
        className="flex items-center px-6 py-4 flex-shrink-0"
        style={{
          background: "oklch(1 0 0)",
          borderBottom: "1px solid oklch(0.875 0.01 240)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "oklch(0.55 0.18 258 / 0.12)" }}
          >
            <Sparkles
              className="w-4 h-4"
              style={{ color: "oklch(0.55 0.18 258)" }}
            />
          </div>
          <div>
            <h1
              className="text-sm font-semibold"
              style={{ color: "oklch(0.18 0.02 240)" }}
            >
              {activeConvo?.title ?? "New Conversation"}
            </h1>
            <p className="text-xs" style={{ color: "oklch(0.55 0.01 258)" }}>
              {settings?.modelPreference ?? "llama3-8b-8192"} · Personal AI
            </p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-6 pt-6"
        style={{ background: "oklch(0.976 0.005 240)" }}
      >
        {showWelcome && !isThinking ? (
          <WelcomeScreen onPrompt={(t) => handleSend(t)} />
        ) : (
          <div className="max-w-3xl mx-auto">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id.toString()}
                  role={msg.role}
                  content={msg.content}
                  timestamp={msg.timestamp}
                />
              ))}
            </AnimatePresence>
            {isThinking && <TypingIndicator />}
            {isError && (
              <div
                data-ocid="chat.error_state"
                className="flex items-center gap-2 text-sm px-4 py-3 rounded-xl mb-4"
                style={{
                  background: "oklch(0.95 0.05 20)",
                  color: "oklch(0.5 0.15 20)",
                }}
              >
                <AlertCircle className="w-4 h-4" />
                Failed to load messages
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div
        className="flex-shrink-0 px-6 py-4"
        style={{
          background: "oklch(1 0 0)",
          borderTop: "1px solid oklch(0.875 0.01 240)",
        }}
      >
        <div className="max-w-3xl mx-auto">
          <div
            className="flex items-end gap-3 rounded-2xl px-4 py-3"
            style={{
              background: "oklch(0.976 0.005 240)",
              border: "1.5px solid oklch(0.875 0.01 240)",
            }}
          >
            <Textarea
              data-ocid="chat.textarea"
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Personal AI... (Enter to send, Shift+Enter for newline)"
              disabled={isThinking}
              rows={1}
              className="flex-1 bg-transparent border-0 resize-none focus-visible:ring-0 p-0 text-sm min-h-[24px] max-h-40"
              style={{ color: "oklch(0.18 0.02 240)" }}
            />
            <Button
              data-ocid="chat.submit_button"
              onClick={() => handleSend()}
              disabled={!input.trim() || isThinking}
              size="sm"
              className="rounded-xl h-9 w-9 p-0 flex-shrink-0"
              style={{
                background:
                  input.trim() && !isThinking
                    ? "oklch(0.55 0.18 258)"
                    : "oklch(0.88 0.01 240)",
                color:
                  input.trim() && !isThinking ? "white" : "oklch(0.6 0.01 240)",
                transition: "background 0.15s",
              }}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p
            className="text-center text-xs mt-2"
            style={{ color: "oklch(0.65 0.01 240)" }}
          >
            Personal AI can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </div>
  );
}
