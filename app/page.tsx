import { createClient } from "@/lib/supabase/server";
import { Users, Mail, CheckCircle2, XCircle, Clock } from "lucide-react";

export const revalidate = 30; // revalidate every 30 seconds (ISR)

export default async function DashboardPage() {
  const supabase = await createClient();

  // Total user count
  const { count: totalUsers } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true });

  // New signups in the last 24h
  const { count: newToday } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .gte(
      "created_at",
      new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    );

  // Digest log — newest first
  const { data: digestLogs } = await supabase
    .from("digest_log")
    .select("id, sent_at, user_count, recipient, status")
    .order("sent_at", { ascending: false })
    .limit(50);

  const lastRun = digestLogs?.[0]?.sent_at
    ? new Date(digestLogs[0].sent_at).toLocaleString()
    : null;

  return (
    <div className="min-h-screen bg-[#0f0f13] text-white">
      {/* ── Header ── */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Mail className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">
              Daily Digest
            </span>
          </div>
          {lastRun && (
            <span className="text-xs text-white/40 flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              Last run: {lastRun}
            </span>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-10">
        {/* ── Page Title ── */}
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Growth Dashboard
          </h1>
          <p className="text-white/40 mt-1 text-sm">
            Live user metrics &amp; email digest history
          </p>
        </div>

        {/* ── Live Stats Cards ── */}
        <section aria-labelledby="stats-heading">
          <h2
            id="stats-heading"
            className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-4"
          >
            Live Stats
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Total Users */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 flex items-start gap-4 hover:bg-white/[0.07] transition">
              <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-600/20 border border-violet-500/30 flex items-center justify-center">
                <Users className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <p className="text-sm text-white/50 mb-1">Total Users</p>
                <p className="text-4xl font-bold text-white tabular-nums">
                  {totalUsers ?? 0}
                </p>
              </div>
            </div>

            {/* New Today */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 flex items-start gap-4 hover:bg-white/[0.07] transition">
              <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex items-center justify-center">
                <Users className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-white/50 mb-1">New (last 24h)</p>
                <p className="text-4xl font-bold text-white tabular-nums">
                  {newToday ?? 0}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Digest Log Table ── */}
        <section aria-labelledby="log-heading">
          <div className="flex items-center gap-3 mb-4">
            <Mail className="w-4 h-4 text-white/40" />
            <h2
              id="log-heading"
              className="text-xs font-semibold uppercase tracking-widest text-white/30"
            >
              Digest Log
            </h2>
            {digestLogs && (
              <span className="ml-auto text-xs text-white/30">
                {digestLogs.length} record{digestLogs.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 overflow-hidden">
            {!digestLogs || digestLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-white/30">
                <Mail className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-sm">No digest runs yet.</p>
                <p className="text-xs mt-1 opacity-60">
                  Invoke the Edge Function to send your first digest.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white/30">
                        Sent At
                      </th>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white/30">
                        Users
                      </th>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white/30">
                        Recipient
                      </th>
                      <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white/30">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {digestLogs.map((log, i) => (
                      <tr
                        key={log.id}
                        className={`border-b border-white/5 transition hover:bg-white/[0.035] ${
                          i % 2 === 0 ? "bg-transparent" : "bg-white/[0.02]"
                        }`}
                      >
                        <td className="px-5 py-3.5 text-white/60 whitespace-nowrap">
                          {new Date(log.sent_at).toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 tabular-nums font-medium text-white">
                          {log.user_count ?? 0}
                        </td>
                        <td className="px-5 py-3.5 text-white/50 font-mono text-xs">
                          {log.recipient ?? "—"}
                        </td>
                        <td className="px-5 py-3.5">
                          {log.status === "ok" ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" />
                              ok
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                              <XCircle className="w-3 h-3" />
                              error
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 mt-16 py-6 text-center text-xs text-white/20">
        Daily Digest MVP · Powered by{" "}
        <span className="text-white/40">Supabase</span> &amp;{" "}
        <span className="text-white/40">Resend</span>
      </footer>
    </div>
  );
}
