import { Sparkles } from "lucide-react";
import { motion } from "motion/react";

const EXAMPLE_PROMPTS = [
  { emoji: "💡", text: "Explain quantum computing in simple terms" },
  { emoji: "✍️", text: "Write a cover letter for a software engineer role" },
  { emoji: "🧮", text: "Help me debug this JavaScript function" },
  { emoji: "📊", text: "Create a marketing strategy for my startup" },
];

interface WelcomeScreenProps {
  onPrompt: (text: string) => void;
}

export function WelcomeScreen({ onPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center max-w-xl w-full"
      >
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 mx-auto"
          style={{
            background: "oklch(0.55 0.18 258 / 0.12)",
            border: "1px solid oklch(0.55 0.18 258 / 0.25)",
          }}
        >
          <Sparkles
            className="w-8 h-8"
            style={{ color: "oklch(0.55 0.18 258)" }}
          />
        </div>

        <h2
          className="text-3xl font-bold mb-2"
          style={{ color: "oklch(0.2 0.02 240)" }}
        >
          How can I help you today?
        </h2>
        <p
          className="text-base mb-10"
          style={{ color: "oklch(0.52 0.01 258)" }}
        >
          Start a conversation or pick an example below
        </p>

        <div className="grid grid-cols-2 gap-3">
          {EXAMPLE_PROMPTS.map((p, i) => (
            <motion.button
              key={p.text}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              data-ocid={`welcome.item.${i + 1}`}
              onClick={() => onPrompt(p.text)}
              className="text-left p-4 rounded-xl transition-all hover:shadow-chat group"
              style={{
                background: "oklch(1 0 0)",
                border: "1px solid oklch(0.875 0.01 240)",
              }}
            >
              <div className="text-xl mb-2">{p.emoji}</div>
              <p
                className="text-sm font-medium leading-snug"
                style={{ color: "oklch(0.25 0.02 240)" }}
              >
                {p.text}
              </p>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
