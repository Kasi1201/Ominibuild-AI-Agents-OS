import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { encryptKey } from "@/lib/ai/models";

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

// GET /api/keys - Retrieve status of keys (if active, without revealing key content)
export async function GET(req: NextRequest) {
  try {
    const user = await getOrCreateDefaultUser();
    const keys = await prisma.aPIKey.findMany({
      where: { userId: user.id }
    });

    const activeProviders = keys.map(k => k.provider);
    return NextResponse.json({ activeProviders });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/keys - Insert or update key config
export async function POST(req: NextRequest) {
  try {
    const user = await getOrCreateDefaultUser();
    const body = await req.json();
    const { provider, name, keyVal } = body;

    if (!provider || !keyVal) {
      return NextResponse.json({ error: "Provider and key value are required" }, { status: 400 });
    }

    const encrypted = encryptKey(keyVal);

    // Upsert key
    const existingKey = await prisma.aPIKey.findFirst({
      where: {
        userId: user.id,
        provider
      }
    });

    let result;
    if (existingKey) {
      result = await prisma.aPIKey.update({
        where: { id: existingKey.id },
        data: {
          name: name || provider,
          keyVal: encrypted
        }
      });
    } else {
      result = await prisma.aPIKey.create({
        data: {
          userId: user.id,
          provider,
          name: name || provider,
          keyVal: encrypted
        }
      });
    }

    return NextResponse.json({ success: true, provider: result.provider });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/keys - Delete key config
export async function DELETE(req: NextRequest) {
  try {
    const user = await getOrCreateDefaultUser();
    const { searchParams } = new URL(req.url);
    const provider = searchParams.get("provider");

    if (!provider) {
      return NextResponse.json({ error: "Provider is required" }, { status: 400 });
    }

    await prisma.aPIKey.deleteMany({
      where: {
        userId: user.id,
        provider
      }
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
