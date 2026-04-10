/**
 * A dictionary of common web development terms for auto-tag extraction.
 * When a user types an error title, we scan against this list to suggest tags.
 */
export const TAG_DICTIONARY: string[] = [
  // Frameworks & Libraries
  "react",
  "nextjs",
  "next.js",
  "vue",
  "angular",
  "svelte",
  "express",
  "node",
  "nodejs",
  "deno",
  "bun",
  "vite",
  "webpack",
  "remix",
  "nuxt",
  "gatsby",

  // Languages
  "javascript",
  "typescript",
  "python",
  "rust",
  "go",
  "java",
  "css",
  "html",
  "sql",
  "graphql",

  // Runtime & Environment
  "browser",
  "server",
  "ssr",
  "csr",
  "edge",
  "middleware",
  "api",
  "serverless",
  "lambda",
  "vercel",
  "netlify",
  "docker",
  "kubernetes",
  "nginx",

  // Database
  "postgres",
  "postgresql",
  "mysql",
  "mongodb",
  "redis",
  "prisma",
  "drizzle",
  "supabase",
  "firebase",
  "sqlite",

  // Error Types
  "typeerror",
  "referenceerror",
  "syntaxerror",
  "rangeerror",
  "undefined",
  "null",
  "nan",
  "promise",
  "async",
  "await",
  "callback",

  // Common Issues
  "cors",
  "authentication",
  "auth",
  "jwt",
  "token",
  "session",
  "cookie",
  "cache",
  "hydration",
  "rendering",
  "routing",
  "router",
  "fetch",
  "axios",
  "websocket",
  "socket",

  // Tooling
  "eslint",
  "prettier",
  "babel",
  "postcss",
  "tailwind",
  "tailwindcss",
  "sass",
  "less",
  "npm",
  "yarn",
  "pnpm",

  // Architecture
  "component",
  "hook",
  "state",
  "context",
  "redux",
  "zustand",
  "form",
  "validation",
  "testing",
  "jest",
  "vitest",
  "cypress",
  "playwright",

  // DevOps & Deployment
  "ci",
  "cd",
  "pipeline",
  "build",
  "deploy",
  "env",
  "environment",
  "production",
  "development",
  "staging",
];

/**
 * Extract matching tags from a text input by scanning against the dictionary.
 */
export function extractTagsFromText(text: string): string[] {
  const lowerText = text.toLowerCase();
  const found: string[] = [];

  for (const tag of TAG_DICTIONARY) {
    if (lowerText.includes(tag.toLowerCase()) && !found.includes(tag)) {
      // Normalize similar tags
      const normalized =
        tag === "next.js" ? "nextjs" : tag === "nodejs" ? "node" : tag;
      if (!found.includes(normalized)) {
        found.push(normalized);
      }
    }
  }

  return found;
}
