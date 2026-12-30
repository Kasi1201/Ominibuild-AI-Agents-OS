import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import { runAgentTask } from "@/lib/agents/orchestrator";

const prisma = new PrismaClient();

async function getOrCreateDefaultUser() {
  const existingUser = await prisma.user.findFirst();
  if (existingUser) return existingUser;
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
    const { goal, agentType, threadId } = body;

    if (!goal || !agentType) {
      return new Response(JSON.stringify({ error: "Goal and Agent Type are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const user = await getOrCreateDefaultUser();
    let activeThreadId = threadId;

    if (!activeThreadId) {
      const thread = await prisma.chatThread.create({
        data: {
          userId: user.id,
          title: `Agent Loop: ${goal.slice(0, 30)}...`,
          model: "gemini-2.5-flash"
        }
      });
      activeThreadId = thread.id;
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Run orchestrator and capture update events
        const onUpdate = (update: any) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(update)}\n\n`)
          );
        };

        try {
          await runAgentTask(goal, activeThreadId, agentType, onUpdate);
        } catch (taskErr: any) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ log: `[CRITICAL ERROR]: ${taskErr.message}` })}\n\n`)
          );
        } finally {
          controller.close();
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
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
