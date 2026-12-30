import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Deterministic mock vector generation (normalised float array of 128 elements based on string hash codes)
// Ensures out-of-the-box local sandbox RAG runs without requiring live external token keys.
export function getDeterministicMockVector(text: string): number[] {
  const vectorSize = 128;
  const vector = Array.from({ length: vectorSize }, () => 0);
  
  for (let i = 0; i < text.length; i++) {
    const charCode = text.charCodeAt(i);
    const bucket = (charCode * (i + 1)) % vectorSize;
    vector[bucket] += charCode;
  }

  // Normalise the vector
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (magnitude === 0) return vector;
  return vector.map(val => val / magnitude);
}

// Calculate cosine similarity between two float vectors
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Chunk text contents into segments with overlap
export function chunkText(content: string, chunkSize = 500, overlap = 100): string[] {
  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < content.length) {
    const chunk = content.slice(startIndex, startIndex + chunkSize);
    chunks.push(chunk);
    startIndex += chunkSize - overlap;
  }

  return chunks;
}

// Handle document chunking, embedding generations, and indexing DB writes
export async function indexDocument(
  name: string,
  content: string,
  fileType: string,
  fileSize: number
) {
  // 1. Create document record
  const doc = await prisma.knowledgeDocument.create({
    data: {
      name,
      fileType,
      filePath: `C:/Users/kasi/.gemini/antigravity/scratch/omni-agent-os/knowledge/${name}`,
      status: "indexing",
      fileSize,
      tokenCount: Math.ceil(content.length / 4),
      content
    }
  });

  try {
    // 2. Perform chunking
    const chunks = chunkText(content);

    // 3. Generate mock user (since MemoryNodes need user relation)
    let defaultUser = await prisma.user.findFirst();
    if (!defaultUser) {
      defaultUser = await prisma.user.create({
        data: {
          email: "sandbox@omniagent.os",
          name: "Sandbox User"
        }
      });
    }

    // 4. Loop chunks, generate mock vector and save as MemoryNode
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const vector = getDeterministicMockVector(chunk);

      await prisma.memoryNode.create({
        data: {
          userId: defaultUser.id,
          key: `doc_${doc.id}_chunk_${i}`,
          value: chunk,
          embedding: JSON.stringify(vector),
          category: "fact"
        }
      });
    }

    // 5. Update doc status
    await prisma.knowledgeDocument.update({
      where: { id: doc.id },
      data: { status: "indexed" }
    });

    return doc;
  } catch (err: any) {
    await prisma.knowledgeDocument.update({
      where: { id: doc.id },
      data: { status: "failed" }
    });
    throw err;
  }
}

// Retrieve relevant chunks matching query semantic content
export async function performSemanticSearch(query: string, limit = 4) {
  const queryVector = getDeterministicMockVector(query);
  const memories = await prisma.memoryNode.findMany({
    where: { category: "fact" }
  });

  const scoredResults = memories
    .map(mem => {
      try {
        const memVector = JSON.parse(mem.embedding) as number[];
        const similarity = cosineSimilarity(queryVector, memVector);
        return { value: mem.value, similarity };
      } catch (e) {
        return { value: mem.value, similarity: 0 };
      }
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);

  return scoredResults;
}
