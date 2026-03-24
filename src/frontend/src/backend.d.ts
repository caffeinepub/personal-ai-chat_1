import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Message {
    id: bigint;
    content: string;
    role: string;
    timestamp: Time;
}
export interface Settings {
    systemPrompt: string;
    modelPreference: string;
}
export type Time = bigint;
export interface ConversationSummary {
    id: bigint;
    title: string;
    lastMessageTimestamp: Time;
    messageCount: bigint;
}
export interface ChatResponse {
    messageId: bigint;
    assistantResponse: string;
    conversationId: bigint;
}
export interface ChatRequest {
    model: string;
    userMessage: string;
    conversationId: bigint;
}
export interface backendInterface {
    createConversation(title: string): Promise<bigint>;
    deleteConversation(conversationId: bigint): Promise<void>;
    getConversationMessages(conversationId: bigint): Promise<Array<Message>>;
    getConversationSummaries(): Promise<Array<ConversationSummary>>;
    getSettings(): Promise<Settings>;
    isApiKeySet(): Promise<boolean>;
    saveSettings(newSettings: Settings): Promise<void>;
    sendMessage(request: ChatRequest): Promise<ChatResponse>;
    setApiKey(newKey: string): Promise<void>;
}
