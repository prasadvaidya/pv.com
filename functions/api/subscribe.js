// Cloudflare Pages Function: POST /api/subscribe
//
// Receives every signup form on the site (the first customers kit and the product
// waitlists), drops bots, and appends the signup to a private Google Sheet through an
// Apps Script web app. The sheet is never exposed: the script can only add rows, its URL
// lives in a Cloudflare secret, and it rejects any request without the shared token.
//
// Secrets (Cloudflare Pages -> this project -> Settings -> Variables and Secrets):
//   SIGNUP_WEBHOOK_URL    the Apps Script web app URL (ends in /exec)
//   SIGNUP_WEBHOOK_TOKEN  the same token saved as SIGNUP_TOKEN in the script's properties
// Local development: put both in .dev.vars and run `npx wrangler pages dev dist`.
// Setup steps: integrations/google-sheets/README.md

const FIELDS = [
  "product",
  "funnel",
  "source",
  "cta_location",
  "landing_page",
  "referrer",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term"
];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FIELD_LENGTH = 500;

// Follow the form's redirect only to one of this site's own /thanks/ pages, and always on
// the host that served the request. This blocks open redirects and keeps preview
// deployments and local runs on their own host.
function thanksPath(value) {
  try {
    const { pathname } = new URL(String(value ?? ""), "https://placeholder.invalid");
    return /^\/[a-z0-9/-]+\/thanks\/$/.test(pathname) ? pathname : "/";
  } catch {
    return "/";
  }
}

function messagePage(status, title, message) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
  body { margin: 0; font-family: -apple-system, system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
         background: #fdfdfb; color: #1c1c1a; line-height: 1.6; }
  main { max-width: 34rem; margin: 0 auto; padding: 5rem 1.25rem; }
  h1 { font-size: 1.3rem; font-weight: 600; margin: 0 0 0.6rem; }
  p { color: #6f6d66; margin: 0 0 1.2rem; }
  a { color: #2b5fd9; }
  @media (prefers-color-scheme: dark) {
    body { background: #131312; color: #e9e7e1; } p { color: #a19e95; } a { color: #8fb0f0; }
  }
</style>
</head>
<body><main><h1>${title}</h1><p>${message}</p><p><a href="javascript:history.back()">Go back</a></p></main></body>
</html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export async function onRequestPost({ request, env }) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return messagePage(400, "Something went wrong", "The form didn't send properly. Please try again.");
  }

  const redirectTo = new URL(thanksPath(form.get("redirect")), request.url).toString();

  // Honeypot: the box is hidden from people, so only bots tick it. Act as if it worked,
  // so a bot learns nothing, but save nothing.
  if (form.get("botcheck")) return Response.redirect(redirectTo, 303);

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return messagePage(400, "Check your email address", "That doesn't look like a complete email address.");
  }

  if (!env.SIGNUP_WEBHOOK_URL || !env.SIGNUP_WEBHOOK_TOKEN) {
    console.error("signup: SIGNUP_WEBHOOK_URL or SIGNUP_WEBHOOK_TOKEN is not set");
    return messagePage(503, "Signups are paused", "Signups aren't connected right now. Please try again later.");
  }

  const fields = { email };
  for (const name of FIELDS) fields[name] = String(form.get(name) ?? "").slice(0, MAX_FIELD_LENGTH);
  fields.country = request.cf?.country ?? "";

  let saved = false;
  try {
    const response = await fetch(env.SIGNUP_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: env.SIGNUP_WEBHOOK_TOKEN, fields }),
      redirect: "follow"
    });
    const result = await response.json().catch(() => null);
    saved = response.ok && result?.ok === true;
    // Never log the email address itself.
    if (!saved) console.error(`signup: sheet refused the row (HTTP ${response.status}, ${result?.error ?? "no reason"})`);
  } catch (error) {
    console.error(`signup: could not reach the sheet: ${error}`);
  }

  if (!saved) {
    return messagePage(502, "Something went wrong", "Your signup didn't go through. Please go back and try again in a minute.");
  }
  return Response.redirect(redirectTo, 303);
}

export function onRequest() {
  return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
}
