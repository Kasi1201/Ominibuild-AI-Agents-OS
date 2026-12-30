import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const logs = await prisma.analyticsLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20
    });

    const aggregate = await prisma.analyticsLog.aggregate({
      _sum: {
        promptTokens: true,
        completionTokens: true,
        cost: true
      },
      _avg: {
        latency: true
      },
      _count: {
        id: true
      }
    });

    // Calculate model usage distribution
    const modelGroup = await prisma.analyticsLog.groupBy({
      by: ["model"],
      _count: {
        id: true
      }
    });

    const modelSplit = modelGroup.map(item => ({
      model: item.model,
      count: item._count.id
    }));

    return NextResponse.json({
      recentLogs: logs,
      summary: {
        totalRequests: aggregate._count.id || 0,
        totalTokens: (aggregate._sum.promptTokens || 0) + (aggregate._sum.completionTokens || 0),
        totalCost: aggregate._sum.cost || 0.0,
        avgLatency: Math.round(aggregate._avg.latency || 0)
      },
      modelSplit
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
