"use server";

import { GoogleGenAI } from "@google/genai";
import { getAllScars } from "@/lib/mdx";
import type { ScarData } from "@/lib/mdx";

// In-memory cache for embeddings
let cachedEmbeddings: {
  scars: ScarData[];
  vectors: number[][];
  count: number;
} | null = null;

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0,
    normA = 0,
    normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function getEmbedding(
  ai: GoogleGenAI,
  text: string
): Promise<number[]> {
  const result = await ai.models.embedContent({
    model: "text-embedding-004",
    contents: text,
  });
  return result.embeddings?.[0]?.values || [];
}

export async function searchScarsWithAI(
  query: string
): Promise<{ slug: string; title: string; similarity: number }[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY not set, AI search unavailable.");
    return [];
  }

  const ai = new GoogleGenAI({ apiKey });

  // Fetch current scars
  const allScars = await getAllScars();

  // Invalidate cache if scar count changed
  if (!cachedEmbeddings || cachedEmbeddings.count !== allScars.length) {
    console.log("[search] Building embedding cache...");

    const vectors: number[][] = [];
    for (const scar of allScars) {
      const text = `${scar.title} ${scar.tags.join(" ")} ${scar.errorMessage || ""} ${scar.content.slice(0, 500)}`;
      const embedding = await getEmbedding(ai, text);
      vectors.push(embedding);
    }

    cachedEmbeddings = {
      scars: allScars,
      vectors,
      count: allScars.length,
    };
    console.log(`[search] Cached ${allScars.length} embeddings.`);
  }

  // Generate embedding for the query
  const queryEmbedding = await getEmbedding(ai, query);

  // Compute similarity scores
  const results = cachedEmbeddings.scars
    .map((scar, i) => ({
      slug: scar.slug,
      title: scar.title,
      similarity: cosineSimilarity(queryEmbedding, cachedEmbeddings!.vectors[i]),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 8);

  return results;
}
