/** Minimal GitHub REST client for the admin app: reads content and writes atomic commits. */

export const REPO = process.env.NEXT_PUBLIC_GH_REPO || 'safaa98-iraq/port';
export const BRANCH = process.env.NEXT_PUBLIC_GH_BRANCH || 'main';
export const DATA_PATH = 'content/data.json';
const API = 'https://api.github.com';

export class GitHubError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export type CommitFile = { path: string; content: string | Blob };

function b64FromBytes(bytes: Uint8Array) {
  let s = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(s);
}
async function toBase64(c: string | Blob) {
  if (typeof c === 'string') return b64FromBytes(new TextEncoder().encode(c));
  return b64FromBytes(new Uint8Array(await c.arrayBuffer()));
}

export class GitHub {
  constructor(public token: string) {}

  async req<T>(path: string, init: RequestInit & { raw?: boolean } = {}): Promise<T> {
    const r = await fetch(API + path, {
      ...init,
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: init.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    if (!r.ok) {
      let msg = r.statusText;
      try {
        msg = (await r.json()).message || msg;
      } catch {}
      throw new GitHubError(msg, r.status);
    }
    return (init.raw ? r.text() : r.json()) as Promise<T>;
  }

  /** Checks the token can push to the repo. */
  async verify() {
    const repo = await this.req<{ permissions?: { push?: boolean } }>(`/repos/${REPO}`);
    if (!repo.permissions?.push) throw new GitHubError('هذا الرمز لا يملك صلاحية الكتابة على المستودع.', 403);
    // Fine-grained tokens can read but not write unless Contents is "Read and write": test with a tiny blob.
    try {
      await this.req(`/repos/${REPO}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: 'ok', encoding: 'utf-8' }) });
    } catch (e) {
      if (e instanceof GitHubError && (e.status === 403 || e.status === 404))
        throw new GitHubError('الرمز يقرأ المستودع لكنه لا يستطيع الكتابة. عدّلي الرمز في GitHub واجعلي Contents على Read and write للمستودع port.', 403);
      throw e;
    }
  }

  /** Returns the file text and its blob sha. */
  async readText(path: string) {
    const meta = await this.req<{ sha: string }>(`/repos/${REPO}/contents/${path}?ref=${BRANCH}`);
    const text = await this.req<string>(`/repos/${REPO}/contents/${path}?ref=${BRANCH}`, { raw: true });
    return { text, sha: meta.sha };
  }

  async fileSha(path: string) {
    try {
      return (await this.req<{ sha: string }>(`/repos/${REPO}/contents/${path}?ref=${BRANCH}`)).sha;
    } catch (e) {
      if (e instanceof GitHubError && e.status === 404) return null;
      throw e;
    }
  }

  /** One commit with many files (create/update) and deletions. Returns the new blob sha of each written path. */
  async commit(message: string, files: CommitFile[], deletes: string[] = [], attempt = 0): Promise<Record<string, string>> {
    const blobs: Record<string, string> = {};
    for (const f of files) {
      const b = await this.req<{ sha: string }>(`/repos/${REPO}/git/blobs`, {
        method: 'POST',
        body: JSON.stringify({ content: await toBase64(f.content), encoding: 'base64' }),
      });
      blobs[f.path] = b.sha;
    }
    const ref = await this.req<{ object: { sha: string } }>(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
    const head = await this.req<{ tree: { sha: string } }>(`/repos/${REPO}/git/commits/${ref.object.sha}`);
    const tree = await this.req<{ sha: string }>(`/repos/${REPO}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: head.tree.sha,
        tree: [
          ...files.map((f) => ({ path: f.path, mode: '100644', type: 'blob', sha: blobs[f.path] })),
          ...deletes.map((p) => ({ path: p, mode: '100644', type: 'blob', sha: null })),
        ],
      }),
    });
    const commit = await this.req<{ sha: string }>(`/repos/${REPO}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({ message, tree: tree.sha, parents: [ref.object.sha] }),
    });
    try {
      await this.req(`/repos/${REPO}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
    } catch (e) {
      // someone else moved the branch between our read and write: rebuild on the new head
      if (e instanceof GitHubError && e.status === 422 && attempt < 3) return this.commit(message, files, deletes, attempt + 1);
      throw e;
    }
    return blobs;
  }

  /** Latest Pages deployment run, for the "site is updating" indicator. */
  async latestRun() {
    try {
      const r = await this.req<{ workflow_runs: { status: string; conclusion: string | null; html_url: string; created_at: string }[] }>(
        `/repos/${REPO}/actions/runs?branch=${BRANCH}&per_page=1`,
      );
      return r.workflow_runs[0] || null;
    } catch {
      return null;
    }
  }
}
