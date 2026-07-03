# AGENTS.md

## What this is

An OpenCode plugin + FastAPI server. The plugin hooks `experimental.text.complete`, sends the full conversation history (OpenAI chat completions format) to the server, and appends the returned suggestion to the TUI prompt.

## Architecture

- `opencode_plugin/index.ts` — plugin entry point. Exports `Betty3Plugin`. Runs in Bun (OpenCode plugin runtime).
- `suggestion_server/main.py` — FastAPI app. Single `POST /suggest` endpoint on port 4444.
- Plugin is loaded via symlink: `~/.config/opencode/plugins/betty-3.ts` -> `opencode_plugin/index.ts`
- Types resolve from `~/.config/opencode/node_modules/@opencode-ai/plugin`

## Data flow

1. Agent finishes a response → `experimental.text.complete` hook fires
2. Plugin fetches full conversation via `client.session.messages()` + `client.project.current()`
3. `buildConversationHistory()` walks message parts in order, emitting OpenAI-format messages:
   - `{ role: "user", content }` for user messages
   - `{ role: "assistant", content, tool_calls }` for assistant messages (tool_calls follows OpenAI schema: `{ id, type: "function", function: { name, arguments } }`)
   - `{ role: "tool", tool_call_id, content }` for tool responses
4. The hook's `output.text` is appended as final assistant message (not yet in `session.messages()`)
5. POST to `localhost:4444/suggest` with `{ project_path, conversation_history }`
6. Server returns `{ suggestion }`, plugin calls `client.tui.appendPrompt()`

## Running

```bash
# Terminal 1
cd suggestion_server && uv run uvicorn main:app --port 4444

# Terminal 2: restart opencode
```

## Plugin gotchas

- The `plugin` config array in `opencode.json` resolves from `~/.cache/opencode/node_modules/`, NOT `~/.config/opencode/node_modules/`. For local dev, use the symlink approach into `~/.config/opencode/plugins/`.
- Plugin loading is not logged at INFO level. To verify the hook fires, test with a message and check if text appears in the TUI prompt area.
- Must restart opencode after any plugin file changes.
- `session.messages()` does NOT include the message currently completing — that's why `output.text` is appended manually.

## Server gotchas

- The `suggest` endpoint currently uses `Request` (not pydantic model) as param + manual `SuggestRequest(**body)` validation — this is temporary debug scaffolding for raw body logging. Will revert to `request: SuggestRequest` once the 422 issue is resolved.
- Message schema uses OpenAI chat completions format: `content` is `str | None`, `tool_calls` and `tool_call_id` are optional fields on the same `Message` model.

## Testing

No test suite. Manual testing only: launch opencode + server, send a message, verify the prompt area gets populated with a suggestion after the agent responds. Check server terminal for raw request body logs.
