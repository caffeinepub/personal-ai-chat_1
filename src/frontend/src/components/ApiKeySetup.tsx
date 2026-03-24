import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSetApiKey } from "@/hooks/useQueries";
import { KeyRound, Loader2, Shield, Sparkles, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export function ApiKeySetup() {
  const [apiKey, setApiKey] = useState("");
  const { mutateAsync: setKey, isPending } = useSetApiKey();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;
    try {
      await setKey(apiKey.trim());
      toast.success("API key saved! Welcome to Personal AI.");
    } catch {
      toast.error("Failed to save API key. Please try again.");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.18 0.04 240) 0%, oklch(0.12 0.03 250) 100%)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md mx-4"
      >
        {/* Logo area */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: "oklch(0.55 0.18 258)" }}
          >
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Personal AI</h1>
          <p className="text-sm" style={{ color: "oklch(0.7 0.02 240)" }}>
            Your unlimited private AI assistant
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8 shadow-2xl"
          style={{
            background: "oklch(0.22 0.04 240)",
            border: "1px solid oklch(0.28 0.04 240)",
          }}
        >
          <h2 className="text-xl font-semibold text-white mb-1">
            Connect Groq
          </h2>
          <p className="text-sm mb-6" style={{ color: "oklch(0.65 0.02 240)" }}>
            Enter your Groq API key to start chatting. Your key is stored
            securely on-chain.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="api-key"
                className="text-sm font-medium"
                style={{ color: "oklch(0.82 0.02 240)" }}
              >
                Groq API Key
              </Label>
              <div className="relative">
                <KeyRound
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "oklch(0.6 0.02 240)" }}
                />
                <Input
                  id="api-key"
                  data-ocid="setup.input"
                  type="password"
                  placeholder="gsk_..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="pl-10 text-white placeholder:text-opacity-40 border-0 focus-visible:ring-1"
                  style={{
                    background: "oklch(0.15 0.035 240)",
                    borderColor: "oklch(0.3 0.04 240)",
                    color: "white",
                  }}
                  autoComplete="off"
                />
              </div>
            </div>

            <Button
              data-ocid="setup.submit_button"
              type="submit"
              disabled={isPending || !apiKey.trim()}
              className="w-full font-semibold h-11"
              style={{ background: "oklch(0.55 0.18 258)", color: "white" }}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                "Get Started →"
              )}
            </Button>
          </form>

          {/* Features */}
          <div
            className="mt-6 pt-6 space-y-3"
            style={{ borderTop: "1px solid oklch(0.28 0.04 240)" }}
          >
            {[
              { icon: Zap, text: "Llama 3, Mixtral & Gemma models" },
              { icon: Shield, text: "Key stored securely on ICP blockchain" },
              { icon: Sparkles, text: "Unlimited conversations & history" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <Icon
                  className="w-4 h-4 flex-shrink-0"
                  style={{ color: "oklch(0.55 0.18 258)" }}
                />
                <span
                  className="text-sm"
                  style={{ color: "oklch(0.65 0.02 240)" }}
                >
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p
          className="text-center text-xs mt-4"
          style={{ color: "oklch(0.45 0.02 240)" }}
        >
          Get your API key at{" "}
          <a
            href="https://console.groq.com"
            target="_blank"
            rel="noreferrer"
            className="underline"
            style={{ color: "oklch(0.6 0.12 258)" }}
          >
            console.groq.com
          </a>
        </p>
      </motion.div>
    </div>
  );
}
