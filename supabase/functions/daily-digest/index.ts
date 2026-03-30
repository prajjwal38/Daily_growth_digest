import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const resendApiKey = Deno.env.get("RESEND_API_KEY")!;
  const recipient = Deno.env.get("DIGEST_RECIPIENT")!;

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // ----- 1. Query new users in the past 24 hours -----
  const { data: newUsers, error: queryError } = await supabase
    .from("users")
    .select("id, name, email, created_at")
    .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .order("created_at", { ascending: false });

  if (queryError) {
    console.error("Query error:", queryError.message);
    return new Response(
      JSON.stringify({ ok: false, error: queryError.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const userCount = newUsers?.length ?? 0;

  // ----- 2. Build email HTML -----
  let emailBody: string;

  if (userCount === 0) {
    emailBody = `
      <div style="font-family:sans-serif;max-width:600px;margin:40px auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
        <h2 style="color:#111827;margin-bottom:8px">📊 Daily User Growth Digest</h2>
        <p style="color:#6b7280">No new signups in the last 24 hours.</p>
      </div>`;
  } else {
    const rows = newUsers!
      .map(
        (u) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #f3f4f6;color:#374151">${u.name ?? "—"}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f3f4f6;color:#374151">${u.email}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f3f4f6;color:#9ca3af;font-size:0.875rem">${new Date(u.created_at).toLocaleString()}</td>
      </tr>`
      )
      .join("");

    emailBody = `
      <div style="font-family:sans-serif;max-width:640px;margin:40px auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
        <h2 style="color:#111827;margin-bottom:4px">📊 Daily User Growth Digest</h2>
        <p style="color:#6b7280;margin-bottom:20px"><strong>${userCount}</strong> new signup${userCount !== 1 ? "s" : ""} in the last 24 hours.</p>
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="background:#f9fafb">
              <th style="padding:10px 12px;text-align:left;font-size:0.75rem;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em">Name</th>
              <th style="padding:10px 12px;text-align:left;font-size:0.75rem;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em">Email</th>
              <th style="padding:10px 12px;text-align:left;font-size:0.75rem;font-weight:600;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em">Signed Up</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  // ----- 3. Send email via Resend -----
  let emailStatus = "ok";

  try {
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "digest@resend.dev",
        to: recipient,
        subject: `Daily Digest — ${userCount} new signup${userCount !== 1 ? "s" : ""}`,
        html: emailBody,
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text();
      console.error("Resend error:", errText);
      emailStatus = "error";
    }
  } catch (err) {
    console.error("Fetch error:", err);
    emailStatus = "error";
  }

  // ----- 4. Log to digest_log -----
  const { error: logError } = await supabase.from("digest_log").insert({
    user_count: userCount,
    recipient,
    status: emailStatus,
  });

  if (logError) {
    console.error("Log insert error:", logError.message);
  }

  return new Response(
    JSON.stringify({
      ok: true,
      user_count: userCount,
      recipient,
      status: emailStatus,
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
});
