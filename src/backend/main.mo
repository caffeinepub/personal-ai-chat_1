import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Outcall "./http-outcalls/outcall";

actor {
  type Conversation = {
    id : Nat;
    title : Text;
    createdAt : Time.Time;
    updatedAt : Time.Time;
    messages : [Message];
  };

  type Message = {
    id : Nat;
    role : Text;
    content : Text;
    timestamp : Time.Time;
  };

  type ConversationSummary = {
    id : Nat;
    title : Text;
    lastMessageTimestamp : Time.Time;
    messageCount : Nat;
  };

  module ConversationSummary {
    public func compareByUpdatedAt(s1 : ConversationSummary, s2 : ConversationSummary) : Order.Order {
      Int.compare(s2.lastMessageTimestamp, s1.lastMessageTimestamp);
    };
  };

  type ChatRequest = {
    conversationId : Nat;
    userMessage : Text;
    model : Text;
  };

  type ChatResponse = {
    assistantResponse : Text;
    conversationId : Nat;
    messageId : Nat;
  };

  type Settings = {
    systemPrompt : Text;
    modelPreference : Text;
  };

  let conversations = Map.empty<Nat, Conversation>();
  var conversationCounter = 0;
  var messageCounter = 0;
  var apiKey : ?Text = null;

  var settings : Settings = {
    systemPrompt = "You are a helpful AI assistant.";
    modelPreference = "llama3-8b-8192";
  };

  // char code constants to avoid problematic char literals
  let charDoubleQuote : Char = '\u{22}'; // "
  let charBackslash   : Char = '\u{5C}'; // \
  let charNewline     : Char = '\u{0A}'; // newline
  let charTab         : Char = '\u{09}'; // tab

  // Escape a Text value for embedding in a JSON string
  func escapeJson(s : Text) : Text {
    var result = "";
    for (c in s.chars()) {
      if (c == charDoubleQuote) { result := result # "\\\"" }
      else if (c == charBackslash) { result := result # "\\\\" }
      else if (c == charNewline) { result := result # "\\n" }
      else if (c == charTab) { result := result # "\\t" }
      else { result := result # Text.fromChar(c) };
    };
    result;
  };

  // Build a JSON messages array for the Groq API request
  func buildMessagesJson(sysPrompt : Text, msgs : [Message], userMsg : Text) : Text {
    var json = "[{\"role\":\"system\",\"content\":\"" # escapeJson(sysPrompt) # "\"}";
    for (m in msgs.vals()) {
      json := json # ",{\"role\":\"" # m.role # "\",\"content\":\"" # escapeJson(m.content) # "\"}";
    };
    json := json # ",{\"role\":\"user\",\"content\":\"" # escapeJson(userMsg) # "\"}]";
    json;
  };

  // Extract the content field value from a Groq JSON response.
  // Splits on `"content":"` and reads until the closing unescaped quote.
  func extractContent(json : Text) : Text {
    let parts = json.split(#text "\"content\":\"").toArray();
    if (parts.size() < 2) {
      return "Sorry, I could not parse the response.";
    };
    let afterMarker = parts[1];
    var content = "";
    var escaped = false;
    var done = false;
    for (c in afterMarker.chars()) {
      if (done) {}
      else if (escaped) {
        if (c == 'n') { content := content # "\n" }
        else if (c == 't') { content := content # "\t" }
        else if (c == charDoubleQuote) { content := content # "\"" }
        else if (c == charBackslash) { content := content # "\\" }
        else { content := content # Text.fromChar(c) };
        escaped := false;
      } else if (c == charBackslash) {
        escaped := true;
      } else if (c == charDoubleQuote) {
        done := true;
      } else {
        content := content # Text.fromChar(c);
      };
    };
    content;
  };

  public query func transform(input : Outcall.TransformationInput) : async Outcall.TransformationOutput {
    Outcall.transform(input);
  };

  public shared func setApiKey(newKey : Text) : async () {
    apiKey := ?newKey;
  };

  public query func isApiKeySet() : async Bool {
    switch (apiKey) {
      case (null) { false };
      case (_) { true };
    };
  };

  public shared func createConversation(title : Text) : async Nat {
    let convId = conversationCounter;
    let newConversation : Conversation = {
      id = convId;
      title;
      createdAt = Time.now();
      updatedAt = Time.now();
      messages = [];
    };
    conversations.add(convId, newConversation);
    conversationCounter += 1;
    convId;
  };

  public query func getConversationSummaries() : async [ConversationSummary] {
    conversations.values().toArray().map<Conversation, ConversationSummary>(
      func(conv) {
        {
          id = conv.id;
          title = conv.title;
          lastMessageTimestamp = conv.updatedAt;
          messageCount = conv.messages.size();
        };
      }
    ).sort(ConversationSummary.compareByUpdatedAt);
  };

  public shared func deleteConversation(conversationId : Nat) : async () {
    if (not conversations.containsKey(conversationId)) {
      Runtime.trap("Conversation does not exist");
    };
    conversations.remove(conversationId);
  };

  public query func getConversationMessages(conversationId : Nat) : async [Message] {
    switch (conversations.get(conversationId)) {
      case (null) { Runtime.trap("Conversation does not exist") };
      case (?conv) { conv.messages };
    };
  };

  public shared func saveSettings(newSettings : Settings) : async () {
    settings := newSettings;
  };

  public query func getSettings() : async Settings {
    settings;
  };

  public shared func sendMessage(request : ChatRequest) : async ChatResponse {
    let key = switch (apiKey) {
      case (null) { Runtime.trap("API key not set") };
      case (?k) { k };
    };

    let conv = switch (conversations.get(request.conversationId)) {
      case (null) { Runtime.trap("Conversation does not exist") };
      case (?conv) { conv };
    };

    let userMsg : Message = {
      id = messageCounter;
      role = "user";
      content = request.userMessage;
      timestamp = Time.now();
    };
    messageCounter += 1;

    let updatedMessages = conv.messages.concat([userMsg]);
    let updatedConversation : Conversation = {
      id = conv.id;
      title = if (conv.title == "") { request.userMessage } else { conv.title };
      createdAt = conv.createdAt;
      updatedAt = Time.now();
      messages = updatedMessages;
    };
    conversations.add(conv.id, updatedConversation);

    let model = if (request.model == "") { "llama3-8b-8192" } else { request.model };
    let messagesJson = buildMessagesJson(settings.systemPrompt, conv.messages, request.userMessage);
    let requestBody = "{\"model\":\"" # model # "\",\"messages\":" # messagesJson # ",\"max_tokens\":2048}";

    let responseText = await Outcall.httpPostRequest(
      "https://api.groq.com/openai/v1/chat/completions",
      [
        { name = "Content-Type"; value = "application/json" },
        { name = "Authorization"; value = "Bearer " # key },
      ],
      requestBody,
      transform,
    );

    let assistantContent = extractContent(responseText);

    let assistantMsg : Message = {
      id = messageCounter;
      role = "assistant";
      content = assistantContent;
      timestamp = Time.now();
    };
    messageCounter += 1;

    let finalMessages = updatedConversation.messages.concat([assistantMsg]);
    let finalConversation : Conversation = {
      id = updatedConversation.id;
      title = updatedConversation.title;
      createdAt = updatedConversation.createdAt;
      updatedAt = Time.now();
      messages = finalMessages;
    };
    conversations.add(conv.id, finalConversation);

    {
      assistantResponse = assistantMsg.content;
      conversationId = conv.id;
      messageId = assistantMsg.id;
    };
  };
};
