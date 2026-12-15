# The landing page's lead sheet

When a visitor presses **Send on WhatsApp** on `/home-renovation-klang-valley`, WhatsApp opens with
their answers, and the same answers are saved as a row in a Google Sheet. Someone who opens WhatsApp
but never presses send is still on the sheet, with their name and number.

Only the landing page's form does this. The Contact page's form is separate.

## Set it up (about ten minutes, once)

The sheet is kept in the website agency's Google account and shared with ROUANG (decided 15 Dec
2026). Whichever account creates the sheet and deploys the script owns the leads and keeps the
connection running: moving it to another account means repeating this setup there.

If the browser is signed in to several Google accounts, use a private window signed in to that one
only. Apps Script often fails to open, or opens under the wrong account, otherwise.

### 1. The sheet

1. Go to <https://sheets.new> and name the sheet, for example "ROUANG website leads".
2. Choose **Extensions > Apps Script**.
3. Delete what is in the editor, paste in all of [`lead-sheet/Code.gs`](lead-sheet/Code.gs), and save.
4. Choose **setup** in the list beside **Run**, then press **Run**.
5. Google asks for permission. It may warn that it has not verified the app, because the script is
   your own: choose **Advanced**, then **Go to (project name)**, then **Allow**.
6. The **Execution log** shows `LEAD_SHEET_SECRET for Vercel:` and a long code. Keep it for step 3.
   Treat it like a password.

The sheet now has a **Leads** tab with its headings.

### 2. The web app

1. In the script editor choose **Deploy > New deployment**.
2. Press the gear beside **Select type** and choose **Web app**.
3. Set **Execute as** to **Me**, and **Who has access** to **Anyone** (not "Anyone with a Google
   account", and not "Anyone within" the company).
4. Press **Deploy** and copy the **Web app URL**. It ends in `/exec`.

"Anyone" lets the website reach the script. It does not share the sheet: only people you share the
sheet with can open it, and the script accepts nothing without the secret.

To check, open the URL in a browser. It should say "The ROUANG lead sheet is running."

### 3. The website

In Vercel, open the project, then **Settings > Environment Variables**, and add both:

| Name | Value |
| --- | --- |
| `LEAD_SHEET_URL` | the web app URL from step 2 |
| `LEAD_SHEET_SECRET` | the code from step 1 |

Tick Production. Then redeploy (**Deployments**, the latest one, **Redeploy**): the values take
effect only with a new deployment, which also changes the line under the form's button to say the
answers are saved.

### 4. Test it

Fill in the landing form with your own name and number and press **Send on WhatsApp**. The row should
appear within a few seconds. Delete it afterwards.

### 5. Share it with ROUANG

In the sheet, press **Share** and add each person at ROUANG by email. Leave **General access** on
**Restricted**. **Editor** lets them fill in Status and Notes, but also open the script and its
secret; **Viewer** only lets them read.

## Using the sheet

| Column | What it holds |
| --- | --- |
| Received | When the button was pressed, Malaysian time |
| Name to Details | The visitor's answers |
| Came from | The campaign's tags ("google / cpc"), else Google Ads, Facebook or Instagram, the linking site, or Direct |
| Campaign | The campaign's name, if the ad's link has `utm_campaign` |
| Google click ID | For reporting won projects back to Google Ads later |
| Lead ID | How a visitor's changed answers find their row. Leave it alone |
| Status, Notes | Yours. New leads start as "New"; the website never changes these afterwards |

- If a visitor goes back, changes an answer and sends again, their row is updated. It is not added twice.
- A row means the button was pressed, not that the WhatsApp message was sent. Compare with the chats.
- You can move columns and add your own. Do not rename the headings or the **Leads** tab.
- The privacy notice says enquiries are normally deleted within two years of the last contact, so old
  rows need deleting.
- Share the sheet only with the people who answer enquiries.

## If no rows appear

Each failure is written to Vercel's logs, starting `[lead-sheet]`, without the visitor's details.
WhatsApp opens for the visitor either way.

| The log says | What to do |
| --- | --- |
| nothing at all | The two variables are missing, or the site has not been redeployed since they were added |
| `LEAD_SHEET_URL must be…` | Use the web app URL (`https://script.google.com/macros/s/…/exec`), not the sheet's or the editor's address |
| `"wrong secret"` | Run **setup** again: it shows the same secret. Copy it to Vercel and redeploy |
| `"run setup first"` | Run **setup** |
| `"missing column: …"` | A heading was renamed or deleted. Put it back |
| `not the script's answer` | In **Deploy > Manage deployments**, set access to **Anyone**. Some company Google accounts do not allow this: their administrator has to |

After changing the script's code, choose **Deploy > Manage deployments**, edit the deployment and pick
**New version**. The URL stays the same. A **New deployment** would give a different URL.
