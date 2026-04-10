"use server";

import { revalidatePath } from "next/cache";
import { createScarSchema } from "@/lib/validators";
import { pushToGitHub } from "@/lib/github";

export async function createScar(formData: {
  title: string;
  content: string;
  tags: string[];
  difficulty: string;
  errorMessage?: string;
}): Promise<{ success: boolean; error?: string; slug?: string }> {
  // 1. Validate with Zod
  const parsed = createScarSchema.safeParse(formData);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return {
      success: false,
      error: firstError?.message || "Invalid input",
    };
  }

  const { title, content, tags, difficulty, errorMessage } = parsed.data;

  // 2. Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  // 3. Get current date
  const date = new Date().toISOString().split("T")[0];

  // 4. Build the MDX file content with frontmatter
  const frontmatter = [
    "---",
    `title: "${title.replace(/"/g, '\\"')}"`,
    `date: "${date}"`,
    `tags: [${tags.map((t) => `"${t}"`).join(", ")}]`,
    `difficulty: "${difficulty}"`,
    `errorMessage: "${(errorMessage || "").replace(/"/g, '\\"')}"`,
    "---",
  ].join("\n");

  const fileContent = `${frontmatter}\n\n${content}`;
  const fileName = `${slug}.mdx`;

  // 5. Push to GitHub (primary storage)
  try {
    const pushed = await pushToGitHub(fileName, fileContent);
    if (!pushed) {
      return {
        success: false,
        error: "Failed to save to GitHub. Check your GITHUB_TOKEN and GITHUB_REPO.",
      };
    }
  } catch (err) {
    console.error("GitHub push error:", err);
    return {
      success: false,
      error: "An error occurred while saving to GitHub.",
    };
  }

  // 6. Revalidate the dashboard so the new scar appears immediately
  revalidatePath("/");

  return { success: true, slug };
}
