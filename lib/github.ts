"use server";

const getConfig = () => {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  return { token, repo };
};

export interface GitHubFile {
  name: string;
  path: string;
  sha: string;
  download_url: string;
}

/**
 * Push (create or update) a file to the GitHub repository.
 */
export async function pushToGitHub(
  fileName: string,
  content: string
): Promise<boolean> {
  const { token, repo } = getConfig();
  if (!token || !repo) {
    console.warn("GitHub integration not configured, skipping push.");
    return false;
  }

  const base64Content = Buffer.from(content).toString("base64");
  const url = `https://api.github.com/repos/${repo}/contents/scars/${fileName}`;

  // Check if file already exists (need SHA for updates)
  let sha: string | undefined;
  try {
    const existing = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
      },
    });
    if (existing.ok) {
      const data = await existing.json();
      sha = data.sha;
    }
  } catch {
    // File doesn't exist yet, that's fine
  }

  const body: Record<string, string> = {
    message: `log: ${fileName}`,
    content: base64Content,
  };
  if (sha) body.sha = sha;

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/vnd.github.v3+json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    console.error("GitHub push failed:", err);
    return false;
  }

  return true;
}

/**
 * List all scar files from the GitHub repository.
 */
export async function listScarsFromGitHub(): Promise<GitHubFile[]> {
  const { token, repo } = getConfig();
  if (!token || !repo) {
    console.warn("GitHub not configured, cannot list scars.");
    return [];
  }

  const url = `https://api.github.com/repos/${repo}/contents/scars`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
      },
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      console.error("GitHub list failed:", res.status);
      return [];
    }

    const files: GitHubFile[] = await res.json();
    return files.filter(
      (f) => f.name.endsWith(".mdx") || f.name.endsWith(".md")
    );
  } catch (err) {
    console.error("GitHub list error:", err);
    return [];
  }
}

/**
 * Read a single scar file's raw content from GitHub.
 */
export async function readScarFromGitHub(
  fileName: string
): Promise<string | null> {
  const { token, repo } = getConfig();
  if (!token || !repo) return null;

  const url = `https://api.github.com/repos/${repo}/contents/scars/${fileName}`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
      },
      next: { revalidate: 0 },
    });

    if (!res.ok) return null;

    const data = await res.json();
    const content = Buffer.from(data.content, "base64").toString("utf8");
    return content;
  } catch {
    return null;
  }
}
