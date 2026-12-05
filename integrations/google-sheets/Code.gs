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
 */

const SHEET_NAME = "Signups";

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

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS.map(([header]) => header));
      sheet.setFrozenRows(1);
    }
    sheet.appendRow(COLUMNS.map(([, key]) => (key ? asText_(fields[key]) : new Date())));
  } finally {
    lock.releaseLock();
  }
  return reply_(true);
}

function doGet() {
  return reply_(false, "POST only");
}

function asText_(value) {
  const text = String(value == null ? "" : value).slice(0, 500);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function reply_(ok, error) {
  const body = ok ? { ok: true } : { ok: false, error: error };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
