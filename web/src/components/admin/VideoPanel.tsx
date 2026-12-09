"use client";

import { useEffect, useState, useTransition } from "react";
import { getVideoStatus, startVideoRender, type VideoStatus } from "@/app/admin/actions";
import type { VideoRun } from "@/lib/github";
import { Card } from "./ui";

/** Các bước của workflow mà người dùng cần thấy (tên khớp .github/workflows/render-video.yml) */
const STEPS = [
  { match: "Lấy sản phẩm", label: "Lấy sản phẩm mới nhất" },
  { match: "Xuất video", label: "Xuất video và ảnh bìa" },
  { match: "Đưa lên Supabase", label: "Đưa lên web" },
];
const AVG_SECONDS = 240;

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(iso));

function runLabel(r: VideoRun) {
  if (r.status === "queued" || r.status === "waiting" || r.status === "pending") return { text: "Đang chờ máy chạy", tone: "text-amber-300" };
  if (r.status !== "completed") return { text: "Đang xuất", tone: "text-accent" };
  if (r.conclusion === "success") return { text: "Xong", tone: "text-emerald-300" };
  if (r.conclusion === "cancelled") return { text: "Đã huỷ (có lần bấm mới hơn)", tone: "text-muted" };
  return { text: "Lỗi", tone: "text-accent" };
}

export function VideoPanel({ initial }: { initial: VideoStatus }) {
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [starting, startTransition] = useTransition();
  const [waitingNewRun, setWaitingNewRun] = useState<number | null>(null); // id lần chạy cũ nhất đã thấy
  const [now, setNow] = useState(() => Date.now());

  const latest = s.runs[0];
  const running = !!latest && latest.status !== "completed";
  const polling = running || waitingNewRun !== null;

  // Đang chạy → hỏi trạng thái mỗi 5 giây
  useEffect(() => {
    if (!polling) return;
    const t = setInterval(async () => {
      const next = await getVideoStatus().catch(() => null);
      if (!next) return;
      setS(next);
      if (waitingNewRun !== null && next.runs[0] && next.runs[0].id !== waitingNewRun) setWaitingNewRun(null);
    }, 5000);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(t);
      clearInterval(clock);
    };
  }, [polling, waitingNewRun]);

  const start = () =>
    startTransition(async () => {
      setMsg(null);
      const r = await startVideoRender();
      setMsg({ ok: r.ok, text: r.message });
      if (r.ok) setWaitingNewRun(latest?.id ?? 0);
    });

  if (!s.ready) return <SetupGuide current={s.current} />;

  const elapsed = latest && running ? Math.max(0, Math.round((now - new Date(latest.createdAt).getTime()) / 1000)) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <Card className="overflow-hidden">
        {s.current ? (
          <video key={s.current.mp4} src={s.current.mp4} poster={s.current.poster} controls muted playsInline className="aspect-video w-full bg-ink" />
        ) : (
          <div className="grid aspect-video place-items-center bg-ink p-6 text-center text-sm text-muted">
            Chưa có video trên Supabase. Trang chủ đang dùng video đi kèm code.
            <br />
            Bấm &quot;Tạo lại video&quot; để xuất bản đầu tiên.
          </div>
        )}
        {s.current && (
          <div className="p-4 text-sm text-muted">
            {s.current.renderedAt && <>Xuất lúc {fmt(s.current.renderedAt)} · </>}
            {s.current.products.length} sản phẩm: {s.current.products.join(", ")}
          </div>
        )}
      </Card>

      <div className="space-y-5">
        <Card className="space-y-4 p-5">
          <p className="text-sm text-muted">
            Video lấy các sản phẩm <b className="text-cream">đang hiện trên web</b> (tên, vị, giá, màu). Sửa sản phẩm xong thì bấm tạo lại.
            Mất khoảng 3–5 phút, không cần deploy lại web.
          </p>
          <button
            onClick={start}
            disabled={starting || polling}
            className="w-full rounded-full bg-accent py-3 font-semibold text-ink disabled:opacity-60"
          >
            {starting ? "Đang gửi…" : polling ? "Đang tạo video…" : "Tạo lại video"}
          </button>
          {msg && (
            <p role="status" className={`rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-emerald-400/15 text-emerald-200" : "bg-accent/15"}`}>
              {msg.text}
            </p>
          )}
          {s.error && <p className="rounded-lg bg-accent/15 px-3 py-2 text-sm">{s.error}</p>}

          {waitingNewRun !== null && !running && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Spinner /> Đang chờ GitHub nhận yêu cầu…
            </p>
          )}

          {latest && running && (
            <div className="space-y-3" aria-live="polite">
              <div className="h-1.5 overflow-hidden rounded-full bg-cream/10">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-1000"
                  style={{ width: `${Math.min(95, (elapsed / AVG_SECONDS) * 100)}%` }}
                />
              </div>
              <ol className="space-y-1.5 text-sm">
                {STEPS.map((st) => {
                  const step = latest.steps.find((x) => x.name.startsWith(st.match));
                  const state = !step || step.status === "queued" || step.status === "pending" ? "wait" : step.status !== "completed" ? "run" : step.conclusion === "success" ? "done" : "fail";
                  return (
                    <li key={st.match} className="flex items-center gap-2">
                      {state === "run" ? <Spinner /> : <span className="w-4 text-center">{state === "done" ? "✓" : state === "fail" ? "✕" : "·"}</span>}
                      <span className={state === "wait" ? "text-muted" : state === "fail" ? "text-accent" : "text-cream"}>{st.label}</span>
                    </li>
                  );
                })}
              </ol>
              <p className="text-xs text-muted">
                Đã chạy {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")} · thường mất khoảng {AVG_SECONDS / 60} phút
              </p>
            </div>
          )}
        </Card>

        {s.runs.length > 0 && (
          <Card className="p-5">
            <h2 className="mb-3 font-semibold">Các lần gần đây</h2>
            <ul className="space-y-2 text-sm">
              {s.runs.map((r) => {
                const l = runLabel(r);
                return (
                  <li key={r.id} className="flex items-center justify-between gap-3">
                    <span className="text-muted">{fmt(r.createdAt)}</span>
                    <span className={l.tone}>{l.text}</span>
                    <a href={r.url} target="_blank" rel="noreferrer" className="text-xs text-muted hover:text-cream">
                      Xem log ↗
                    </a>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}

function Spinner() {
  return <span className="inline-block size-4 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden />;
}

function SetupGuide({ current }: { current: VideoStatus["current"] }) {
  return (
    <Card className="max-w-2xl space-y-3 p-6 text-sm">
      <h2 className="text-base font-semibold">Cần cài đặt một lần</h2>
      <p className="text-muted">
        Nút &quot;Tạo lại video&quot; gọi GitHub Actions để xuất video. Web chưa có <code className="text-cream">GITHUB_REPO</code> và{" "}
        <code className="text-cream">GITHUB_TOKEN</code>. Làm theo hướng dẫn trong file{" "}
        <code className="text-cream">docs/tao-lai-video.md</code> của repo, rồi deploy lại.
      </p>
      {current && <p className="text-muted">Video hiện tại trên Supabase được xuất lúc {current.renderedAt ? fmt(current.renderedAt) : "?"}.</p>}
    </Card>
  );
}
