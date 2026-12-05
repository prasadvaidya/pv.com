/**
 * Website signups -> this Google Sheet.
 *
 * Paste into the sheet's Apps Script editor (Extensions > Apps Script) and deploy as a
 * web app: Execute as "Me", Who has access "Anyone". Setup: README.md in this folder.
 *
 * Security:
 * - Requests must carry the token saved in Script Properties as SIGNUP_TOKEN. Anything
 *   else is refused, so knowing the web app URL is not enough to write to the sheet.
 * - The script can only append rows. Nothing here reads the sheet back out.
 * - Every value is stored as plain text, so input such as "=IMPORTXML(...)" can never
 *   run as a formula.
 *
 * Email alert: each new row also sends you an email (from your own Gmail, to yourself).
 * It goes to the Google account that owns this script, or to NOTIFY_EMAIL if you set that
 * in Script Properties. Set SEND_ALERTS to false to turn alerts off. A failed alert never
 * fails the signup: the row is saved first.
 */

const SHEET_NAME = "Signups";
const SEND_ALERTS = true;

// [column header, field name sent by the website]. null = filled in here.
const COLUMNS = [
  ["Received at", null],
  ["Email", "email"],
  ["Form", "product"],
  ["Funnel", "funnel"],
  ["Source page", "source"],
  ["CTA location", "cta_location"],
  ["Landing page", "landing_page"],
  ["Referrer", "referrer"],
  ["UTM source", "utm_source"],
  ["UTM medium", "utm_medium"],
  ["UTM campaign", "utm_campaign"],
  ["UTM content", "utm_content"],
  ["UTM term", "utm_term"],
  ["Country", "country"]
];

function doPost(e) {
  const expected = PropertiesService.getScriptProperties().getProperty("SIGNUP_TOKEN");
  let payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_(false, "bad request");
  }
  if (!expected || !payload || payload.token !== expected) return reply_(false, "unauthorized");

  const fields = payload.fields || {};
  if (!fields.email) return reply_(false, "missing email");

  const book = SpreadsheetApp.getActiveSpreadsheet();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS.map(([header]) => header));
      sheet.setFrozenRows(1);
    }
    sheet.appendRow(COLUMNS.map(([, key]) => (key ? asText_(fields[key]) : new Date())));
  } finally {
    lock.releaseLock();
  }
  notify_(fields, book);
  return reply_(true);
}

// One plain-text email per signup. Reply goes straight to the person who signed up.
function notify_(fields, book) {
  if (!SEND_ALERTS) return;
  try {
    const to =
      PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL") ||
      Session.getEffectiveUser().getEmail();
    if (!to) return;
    const form = oneLine_(fields.funnel || fields.product || "website form");
    const lines = [
      "Email: " + oneLine_(fields.email),
      "Form: " + form,
      "Page: " + oneLine_(fields.source || fields.landing_page),
      "Came from: " + oneLine_(fields.referrer || fields.utm_source || "direct or unknown"),
      "Country: " + oneLine_(fields.country || "unknown"),
      "",
      "All signups: " + book.getUrl(),
      "",
      "Reply to this email to write to them directly."
    ];
    MailApp.sendEmail({
      to: to,
      replyTo: oneLine_(fields.email),
      subject: "New signup: " + form,
      body: lines.join("\n")
    });
  } catch (err) {
    console.error("signup alert failed: " + err);
  }
}

// Run once from the Apps Script editor (choose testAlert, click Run). Google asks you to
// allow the script to send email as you, then a test alert arrives. The sheet is untouched.
function testAlert() {
  notify_(
    { email: "test@example.com", funnel: "Test alert", source: "/", country: "test" },
    SpreadsheetApp.getActiveSpreadsheet()
  );
}

function doGet() {
  return reply_(false, "POST only");
}

function asText_(value) {
  const text = String(value == null ? "" : value).slice(0, 500);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function oneLine_(value) {
  return String(value == null ? "" : value).replace(/[\r\n]+/g, " ").slice(0, 200);
}

function reply_(ok, error) {
  const body = ok ? { ok: true } : { ok: false, error: error };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
