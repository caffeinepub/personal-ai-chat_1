import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Settings } from "../backend.d";
import { useActor } from "./useActor";

export function useIsApiKeySet() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isApiKeySet"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isApiKeySet();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useConversations() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["conversations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConversationSummaries();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: false,
  });
}

export function useMessages(conversationId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["messages", conversationId?.toString()],
    queryFn: async () => {
      if (!actor || conversationId === null) return [];
      return actor.getConversationMessages(conversationId);
    },
    enabled: !!actor && !isFetching && conversationId !== null,
  });
}

export function useSettings() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      if (!actor) return { systemPrompt: "", modelPreference: "gpt-4o-mini" };
      return actor.getSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetApiKey() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (key: string) => {
      if (!actor) throw new Error("No actor");
      await actor.setApiKey(key);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["isApiKeySet"] });
    },
  });
}

export function useCreateConversation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      if (!actor) throw new Error("No actor");
      return actor.createConversation(title);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useDeleteConversation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      await actor.deleteConversation(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (req: {
      conversationId: bigint;
      userMessage: string;
      model: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.sendMessage({
        conversationId: req.conversationId,
        userMessage: req.userMessage,
        model: req.model,
      });
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ["messages", variables.conversationId.toString()],
      });
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useSaveSettings() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (settings: Settings) => {
      if (!actor) throw new Error("No actor");
      await actor.saveSettings(settings);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings"] });
    },
  });
}
