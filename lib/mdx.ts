import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import {
  listScarsFromGitHub,
  readScarFromGitHub,
} from "./github";

export interface ScarFrontmatter {
  title: string;
  date: string;
  tags: string[];
  difficulty: string;
  errorMessage?: string;
  slug: string;
}

export interface ScarData extends ScarFrontmatter {
  content: string; // raw markdown content
  htmlContent?: string; // rendered HTML
}

/**
 * Get all scars — fetches from GitHub as primary source.
 */
export async function getAllScars(): Promise<ScarData[]> {
  const scars: ScarData[] = [];

  try {
    // Primary: read from GitHub
    console.log("[mdx] Fetching scars from GitHub...");
    const files = await listScarsFromGitHub();

    if (files.length > 0) {
      console.log(`[mdx] Found ${files.length} scars on GitHub.`);

      for (const file of files) {
        try {
          const rawContent = await readScarFromGitHub(file.name);
          if (!rawContent) continue;

          const { data, content } = matter(rawContent);
          const slug = file.name.replace(/\.(mdx?|md)$/, "");

          scars.push({
            title: data.title || slug,
            date: data.date || "",
            tags: Array.isArray(data.tags)
              ? data.tags
              : typeof data.tags === "string"
              ? data.tags.split(",").map((t: string) => t.trim())
              : [],
            difficulty: data.difficulty || "Medium",
            errorMessage: data.errorMessage || "",
            slug,
            content,
          });
        } catch (err) {
          console.error(`[mdx] Error parsing ${file.name}:`, err);
        }
      }
    } else {
      console.log("[mdx] No scars found on GitHub.");
    }
  } catch (err) {
    console.error("[mdx] GitHub fetch failed:", err);
  }

  // Sort by date descending (newest first)
  scars.sort((a, b) => {
    if (!a.date || !b.date) return 0;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  return scars;
}

/**
 * Get a single scar by slug.
 */
export async function getScarBySlug(
  slug: string
): Promise<ScarData | null> {
  // Try .mdx first, then .md
  for (const ext of [".mdx", ".md"]) {
    const rawContent = await readScarFromGitHub(`${slug}${ext}`);
    if (rawContent) {
      const { data, content } = matter(rawContent);

      // Render markdown to HTML
      const processed = await remark().use(html).process(content);
      const htmlContent = processed.toString();

      return {
        title: data.title || slug,
        date: data.date || "",
        tags: Array.isArray(data.tags)
          ? data.tags
          : typeof data.tags === "string"
          ? data.tags.split(",").map((t: string) => t.trim())
          : [],
        difficulty: data.difficulty || "Medium",
        errorMessage: data.errorMessage || "",
        slug,
        content,
        htmlContent,
      };
    }
  }

  return null;
}
