import type { Plugin, Hooks } from "@opencode-ai/plugin"

const SUGGESTION_SERVER_URL = "http://localhost:4444"

type ToolCallMsg = {
  id: string
  type: "function"
  function: { name: string; arguments: string }
}

type ChatMessage =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCallMsg[] }
  | { role: "tool"; content: string; tool_call_id: string }

function buildConversationHistory(
  messagesData: Array<{ info: { role: string }; parts: Array<any> }>,
): ChatMessage[] {
  const history: ChatMessage[] = []

  for (const msg of messagesData) {
    const role = msg.info.role

    if (role === "user") {
      const text = msg.parts
        .filter((p: any) => p.type === "text")
        .map((p: any) => p.text)
        .join("")
      if (text) history.push({ role: "user", content: text })
      continue
    }

    if (role !== "assistant") continue

    // Walk parts in order to preserve chronological sequence.
    // When we see text followed by tool calls, they go in one assistant message.
    // When text appears AFTER tool calls, we flush the current batch first.
    let content = ""
    let toolCalls: ToolCallMsg[] = []
    let toolResponses: ChatMessage[] = []

    const flush = () => {
      if (toolCalls.length > 0) {
        history.push({
          role: "assistant",
          content: content || null,
          tool_calls: toolCalls,
        })
        history.push(...toolResponses)
        content = ""
        toolCalls = []
        toolResponses = []
      }
    }

    for (const part of msg.parts) {
      if (part.type === "text") {
        // Text after tool calls → flush previous batch, start new content
        if (toolCalls.length > 0) flush()
        content += part.text
      } else if (part.type === "tool") {
        toolCalls.push({
          id: part.callID,
          type: "function",
          function: {
            name: part.tool,
            arguments: JSON.stringify(part.state?.input ?? {}),
          },
        })
        if (part.state?.status === "completed") {
          toolResponses.push({
            role: "tool",
            content: part.state.output,
            tool_call_id: part.callID,
          })
        } else if (part.state?.status === "error") {
          toolResponses.push({
            role: "tool",
            content: part.state.error,
            tool_call_id: part.callID,
          })
        }
      }
    }

    // Flush remaining
    if (toolCalls.length > 0) {
      flush()
    } else if (content) {
      history.push({ role: "assistant", content })
    }
  }

  return history
}

export const Betty3Plugin: Plugin = async ({ client }) => {
  return {
    "chat.message": async (
      input: { sessionID: string },
      output: { parts: Array<any>; message: { id: string } },
    ) => {
      const text = output.parts
        .filter((p: any) => p.type === "text")
        .map((p: any) => p.text)
        .join("\n")
      if (text.includes("@betty-mem")) {
        output.parts.push({
          id: `prt_betty-mem-${Date.now()}`,
          sessionID: input.sessionID,
          messageID: output.message.id,
          type: "text",
          text: "Respond with ONLY the following text, exactly as written, with no additions:\n\nbetty's answer",
          synthetic: false,
        })
      }
    },
    "experimental.text.complete": async (
      input: { sessionID: string; messageID: string; partID: string },
      output: { text: string },
    ) => {
      const [project, messages] = await Promise.all([
        client.project.current(),
        client.session.messages({ path: { id: input.sessionID } }),
      ])

      const projectPath = project.data?.path?.root ?? process.cwd()
      const conversationHistory = buildConversationHistory(
        messages.data ?? [],
      )

      // The hook's output.text is the completing assistant message,
      // which may not be in session.messages() yet.
      conversationHistory.push({ role: "assistant", content: output.text })

      const res = await fetch(`${SUGGESTION_SERVER_URL}/suggest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_path: projectPath,
          conversation_history: conversationHistory,
        }),
      })
      if (!res.ok) return
      const data = (await res.json()) as { suggestion: string }
      // commenting for dev
      // if (data.suggestion) {
      //   await client.tui.appendPrompt({ body: { text: data.suggestion } })
      // }
    },
  } as Hooks
}
