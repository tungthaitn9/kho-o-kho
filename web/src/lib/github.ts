import "server-only";

/**
 * Gọi GitHub Actions để xuất lại video. Cần biến môi trường trên Vercel / .env.local:
 *   GITHUB_REPO  = "chủ/repo" (vd tungthaitn9/kho-o-kho)
 *   GITHUB_TOKEN = fine-grained token, chỉ repo này, quyền Actions: Read and write
 */
const WORKFLOW = "render-video.yml";

export type RunStep = { name: string; status: string; conclusion: string | null };
export type VideoRun = {
  id: number;
  status: string; // queued | in_progress | completed
  conclusion: string | null; // success | failure | cancelled | …
  createdAt: string;
  updatedAt: string;
  url: string;
  steps: RunStep[];
};

function config() {
  const repo = process.env.GITHUB_REPO;
  const token = process.env.GITHUB_TOKEN;
  return repo && token ? { repo, token } : null;
}
export const githubReady = () => config() !== null;

async function gh(path: string, init: RequestInit = {}) {
  const c = config();
  if (!c) throw new Error("Chưa cài GITHUB_REPO và GITHUB_TOKEN.");
  const res = await fetch(`https://api.github.com/repos/${c.repo}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${c.token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...init.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    if (res.status === 401) throw new Error("GITHUB_TOKEN không hợp lệ hoặc đã hết hạn.");
    if (res.status === 403 || res.status === 404) {
      throw new Error("Token không có quyền chạy workflow (cần quyền Actions: Read and write cho repo), hoặc sai GITHUB_REPO.");
    }
    throw new Error(`GitHub báo lỗi ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.status === 204 ? null : res.json();
}

export async function dispatchVideoRender() {
  await gh(`/actions/workflows/${WORKFLOW}/dispatches`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ref: "main" }),
  });
}

/** Các lần chạy gần nhất (mới nhất trước); lần mới nhất kèm danh sách bước. */
export async function recentVideoRuns(limit = 5): Promise<VideoRun[]> {
  const data = await gh(`/actions/workflows/${WORKFLOW}/runs?per_page=${limit}`);
  const runs: VideoRun[] = (data?.workflow_runs ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as number,
    status: r.status as string,
    conclusion: (r.conclusion as string | null) ?? null,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
    url: r.html_url as string,
    steps: [],
  }));
  if (runs[0]) {
    const jobs = await gh(`/actions/runs/${runs[0].id}/jobs`);
    runs[0].steps = (jobs?.jobs?.[0]?.steps ?? []).map((s: Record<string, unknown>) => ({
      name: s.name as string,
      status: s.status as string,
      conclusion: (s.conclusion as string | null) ?? null,
    }));
  }
  return runs;
}
