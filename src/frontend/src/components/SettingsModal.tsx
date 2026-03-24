import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSaveSettings, useSetApiKey, useSettings } from "@/hooks/useQueries";
import { KeyRound, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const MODELS = [
  { value: "llama3-8b-8192", label: "Llama 3 8B (Fast)" },
  { value: "llama3-70b-8192", label: "Llama 3 70B (Most Capable)" },
  { value: "mixtral-8x7b-32768", label: "Mixtral 8x7B" },
  { value: "gemma-7b-it", label: "Gemma 7B" },
];

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { data: settings } = useSettings();
  const { mutateAsync: saveSettings, isPending: isSaving } = useSaveSettings();
  const { mutateAsync: setApiKey, isPending: isKeyPending } = useSetApiKey();

  const [systemPrompt, setSystemPrompt] = useState("");
  const [model, setModel] = useState("llama3-8b-8192");
  const [apiKey, setApiKey2] = useState("");

  useEffect(() => {
    if (settings) {
      setSystemPrompt(settings.systemPrompt);
      setModel(settings.modelPreference || "llama3-8b-8192");
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      await saveSettings({ systemPrompt, modelPreference: model });
      if (apiKey.trim()) {
        await setApiKey(apiKey.trim());
        setApiKey2("");
      }
      toast.success("Settings saved");
      onClose();
    } catch {
      toast.error("Failed to save settings");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-ocid="settings.dialog" className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* API Key */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Groq API Key</Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                data-ocid="settings.input"
                type="password"
                placeholder="Leave blank to keep current key"
                value={apiKey}
                onChange={(e) => setApiKey2(e.target.value)}
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Model */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">AI Model</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger data-ocid="settings.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODELS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* System prompt */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">System Prompt</Label>
            <Textarea
              data-ocid="settings.textarea"
              placeholder="You are a helpful AI assistant..."
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={4}
              className="resize-none text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Instructions given to the AI before every conversation.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            data-ocid="settings.cancel_button"
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            data-ocid="settings.save_button"
            onClick={handleSave}
            disabled={isSaving || isKeyPending}
            style={{ background: "oklch(0.55 0.18 258)", color: "white" }}
          >
            {isSaving || isKeyPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
