import type { Plugin, Hooks } from "@opencode-ai/plugin"

export const Betty3Plugin: Plugin = async ({ client }) => {
  return {
    "experimental.text.complete": async (
      input: { sessionID: string; messageID: string; partID: string },
      output: { text: string },
    ) => {
      const suggestion = `follow up on: ${output.text.slice(0, 80).trim()}...`
      await client.tui.appendPrompt({ body: { text: suggestion } })
    },
  } as Hooks
}
