import type { Plugin, Hooks } from "@opencode-ai/plugin"

const SUGGESTION_SERVER_URL = "http://localhost:4444"

export const Betty3Plugin: Plugin = async ({ client }) => {
  return {
    "experimental.text.complete": async (
      input: { sessionID: string; messageID: string; partID: string },
      output: { text: string },
    ) => {
      const res = await fetch(`${SUGGESTION_SERVER_URL}/suggest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_path: process.cwd(),
          conversation_history: [
            { role: "assistant", content: output.text },
          ],
        }),
      })
      if (!res.ok) return
      const data = (await res.json()) as { suggestion: string }
      if (data.suggestion) {
        await client.tui.appendPrompt({ body: { text: data.suggestion } })
      }
    },
  } as Hooks
}
