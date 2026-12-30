import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { indexDocument, performSemanticSearch } from "@/lib/rag/embeddings";

const prisma = new PrismaClient();

// GET /api/knowledge - Retrieve documents list or query semantic matches
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query");

    // If query is present, perform a vector search
    if (query) {
      const results = await performSemanticSearch(query);
      return NextResponse.json({ results });
    }

    // Else list all documents
    const documents = await prisma.knowledgeDocument.findMany({
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json({ documents });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/knowledge - Index a document record
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, content, fileType } = body;

    if (!name || !content || !fileType) {
      return NextResponse.json({ error: "Missing document attributes" }, { status: 400 });
    }

    const doc = await indexDocument(name, content, fileType, content.length);
    return NextResponse.json(doc);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/knowledge - Remove a document
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Document ID is required" }, { status: 400 });
    }

    // 1. Delete associated Memory Nodes
    const prefix = `doc_${id}_`;
    await prisma.memoryNode.deleteMany({
      where: {
        key: {
          startsWith: prefix
        }
      }
    });

    // 2. Delete document record
    await prisma.knowledgeDocument.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
