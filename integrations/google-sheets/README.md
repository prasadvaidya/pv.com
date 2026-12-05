# Signups to a Google Sheet

Every signup form on the site (the first customers kit and the product waitlists) posts to
`/api/subscribe`, a Cloudflare Pages Function in `functions/api/subscribe.js`. The function
checks the email, drops bots, and sends the signup to `Code.gs`, which adds one row to a
private Google Sheet.

```
visitor's form -> prasadvaidya.com/api/subscribe (Cloudflare) -> Apps Script web app -> your sheet
```

## Is the sheet exposed?

No.

- The sheet stays private in your Google Drive. Nothing on the site links to it.
- The only way in is the Apps Script web app, and it can only add rows. It has no code
  that reads the sheet.
- The web app URL is stored as a Cloudflare secret, not in the page HTML.
- The script refuses any request without the shared token, so the URL alone is not enough
  to write to the sheet.
- Values are stored as plain text, so nobody can plant a formula in your sheet.
- The public part is `/api/subscribe`. Anyone can submit a signup there, which is the point.
  It drops bots through the hidden honeypot field. If spam ever gets through, add
  Cloudflare Turnstile to the forms.

## One-time setup (about 10 minutes)

1. **Make a token.** In a terminal, run `openssl rand -hex 32`. Copy the output. You'll
   paste it in two places below. Don't commit it or share it.
2. **Create the sheet.** In Google Drive, create a new Google Sheet, for example
   "Website signups". Keep it private.
3. **Add the script.** In the sheet, open Extensions > Apps Script. Delete what's there,
   paste the contents of `Code.gs`, and save.
4. **Save the token in the script.** In the Apps Script editor, open Project Settings (the
   gear icon) > Script Properties > Add script property. Name: `SIGNUP_TOKEN`. Value: the
   token from step 1.
5. **Deploy it.** Click Deploy > New deployment > Select type: Web app.
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click Deploy and authorize it with your Google account. Google warns that the app isn't
   verified. That's expected for your own script: choose Advanced > Go to (project name).
   Copy the web app URL. It ends in `/exec`.
6. **Give Cloudflare the two secrets.** Cloudflare dashboard > Workers & Pages > this site >
   Settings > Variables and Secrets. Add both as type **Secret**, for Production (and for
   Preview if you want preview deployments to save signups too):
   - `SIGNUP_WEBHOOK_URL`: the web app URL from step 5
   - `SIGNUP_WEBHOOK_TOKEN`: the token from step 1
7. **Redeploy** the site so the function picks up the secrets, then submit one test
   signup with your own email. A "Signups" tab with a header row and your test row appears
   in the sheet.

"Who has access: Anyone" means anyone with the URL can send a request to the script. It
does not give anyone access to the sheet, and without the token every request is refused.

## Email alerts

Each new row also sends you a plain-text email from your own Gmail: the address that signed
up, the form, the page, where they came from, the country, and a link to the sheet. Replying
to the alert writes straight to the person who signed up.

- It goes to the Google account that owns the script. To send it somewhere else, add a
  Script Property `NOTIFY_EMAIL` with that address.
- To turn alerts off, change `SEND_ALERTS` to `false` at the top of `Code.gs` and deploy a new
  version.
- If an alert fails (for example, Google's daily limit on emails sent by scripts), the signup
  is still saved and the visitor still gets the download.
- To turn alerts on (or check them), choose `testAlert` in the Apps Script editor's function
  menu and click **Run**. Google asks you to allow the script to send email as you, then a
  test alert arrives. It doesn't touch the sheet. Don't run `doPost` from the editor: it only
  works when the website calls it.

## Changing the script later

After editing `Code.gs`, use Deploy > Manage deployments > edit (pencil) > Version: New
version > Deploy. This keeps the same URL, so Cloudflare needs no change. Creating a
new deployment instead gives a new URL.

## Running it locally

Create `.dev.vars` in the project root (it's gitignored):

```
SIGNUP_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
SIGNUP_WEBHOOK_TOKEN=your-token
```

Then `npm run build` and `npx wrangler pages dev dist`. Plain `npm run dev` doesn't run
Cloudflare Functions, so forms there post to a route that doesn't exist.
