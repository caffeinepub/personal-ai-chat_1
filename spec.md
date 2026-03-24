# Personal AI Chat - Groq Integration

## Current State
The app has a working chat UI with sidebar, conversation history, and settings. The backend `sendMessage` function returns a hardcoded placeholder string instead of calling any real AI API. The frontend references OpenAI (API key prompt, model list, labels).

## Requested Changes (Diff)

### Add
- Real HTTP outcall to Groq API (https://api.groq.com/openai/v1/chat/completions) in the backend sendMessage function
- Groq model list in SettingsModal (llama3-8b-8192, llama3-70b-8192, mixtral-8x7b-32768, gemma-7b-it)
- Markdown rendering in assistant message bubbles

### Modify
- Backend: sendMessage must use http-outcalls to POST to Groq with the stored API key, using the requested model and system prompt from settings
- Frontend ApiKeySetup: Change all OpenAI references to Groq, update placeholder to "gsk_...", link to console.groq.com
- Frontend SettingsModal: Replace OpenAI model list with Groq models, update labels
- Frontend ChatArea: Update error message to reference Groq instead of OpenAI, default model to llama3-8b-8192

### Remove
- Placeholder response logic in backend
- All OpenAI-specific references in frontend

## Implementation Plan
1. Regenerate Motoko backend with Groq HTTP outcall using http-outcalls component
2. Update frontend: ApiKeySetup (Groq branding), SettingsModal (Groq models), ChatArea (error text + default model), add markdown rendering
