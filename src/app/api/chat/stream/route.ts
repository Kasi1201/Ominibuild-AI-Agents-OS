import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { callModelStream } from "@/lib/ai/models";

const prisma = new PrismaClient();

// Helper to ensure a seed user exists so the system runs smoothly out of the box
async function getOrCreateDefaultUser() {
  const existingUser = await prisma.user.findFirst();
  if (existingUser) {
    return existingUser;
  }
  return await prisma.user.create({
    data: {
      email: "sandbox@omniagent.os",
      name: "Sandbox User",
      role: "admin"
    }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { threadId, modelId, prompt, history = [] } = body;

    if (!prompt) {
      return new Response(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const user = await getOrCreateDefaultUser();
    let activeThreadId = threadId;

    // If threadId is not provided, create a new thread
    if (!activeThreadId) {
      const thread = await prisma.chatThread.create({
        data: {
          userId: user.id,
          title: prompt.slice(0, 40) + (prompt.length > 40 ? "..." : ""),
          model: modelId || "gemini-2.5-flash"
        }
      });
      activeThreadId = thread.id;
    }

    // Write user message to DB
    await prisma.message.create({
      data: {
        threadId: activeThreadId,
        role: "user",
        content: prompt,
        type: "text"
      }
    });

    const encoder = new TextEncoder();
    let streamCancelCallback: (() => void) | null = null;

    const stream = new ReadableStream({
      async start(controller) {
        // Yield the thread configuration first
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "meta", threadId: activeThreadId })}\n\n`)
        );

        let fullText = "";

        const onToken = (token: string) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "token", content: token })}\n\n`)
          );
        };

        const onComplete = async (completedText: string, metadata: any) => {
          fullText = completedText;
          try {
            // Write assistant message to DB
            const assistantMsg = await prisma.message.create({
              data: {
                threadId: activeThreadId,
                role: "assistant",
                content: completedText,
                type: completedText.includes("<think>") ? "thinking" : "text",
                promptTokens: metadata.promptTokens || 0,
                completionTokens: metadata.completionTokens || 0,
                cost: metadata.cost || 0.0,
                metadata: JSON.stringify(metadata)
              }
            });

            // Log analytics
            await prisma.analyticsLog.create({
              data: {
                userId: user.id,
                model: modelId || "gemini-2.5-flash",
                path: "/api/chat/stream",
                promptTokens: metadata.promptTokens || 0,
                completionTokens: metadata.completionTokens || 0,
                cost: metadata.cost || 0.0,
                latency: 1200 // Mock latency duration
              }
            });

            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  type: "complete",
                  messageId: assistantMsg.id,
                  content: completedText,
                  metadata
                })}\n\n`
              )
            );
          } catch (dbErr) {
            console.error("DB Logging Error in stream complete:", dbErr);
          } finally {
            controller.close();
          }
        };

        const cancelStream = await callModelStream(
          user.id,
          modelId || "gemini-2.5-flash",
          prompt,
          history,
          onToken,
          onComplete
        );

        streamCancelCallback = cancelStream;
      },
      cancel() {
        if (streamCancelCallback) {
          streamCancelCallback();
        }
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive"
      }
    });
  } catch (err: any) {
    console.error("Chat Stream API Route error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
