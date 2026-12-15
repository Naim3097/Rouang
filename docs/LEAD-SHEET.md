# The website's lead sheet

Every enquiry the website can see is saved as a row in one Google Sheet, labelled by how it came in:

| Entry point | When a row is added | What it holds |
| --- | --- | --- |
| Landing page form | **Send on WhatsApp** is pressed (WhatsApp opens with the answers too) | Name, number and answers |
| Home page form, Contact page form | The form is sent | Name, email or number, and answers |
| WhatsApp button | Any WhatsApp button or link is pressed | The page and the source. No name or number |
| Phone link, Email link | One is pressed | The page and the source. No name or number |

**Not in the sheet:** people who message ROUANG without visiting the website, such as from a
WhatsApp ad, an Instagram message or a saved number. Add those by hand if you want them counted.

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

Fill in the landing form with your own name and number and press **Send on WhatsApp**, send the
Contact page's form, and press a WhatsApp button. Each should add a row within a few seconds. Delete
them afterwards.

### 5. Share it with ROUANG

In the sheet, press **Share** and add each person at ROUANG by email. Leave **General access** on
**Restricted**. **Editor** lets them fill in Status and Notes, but also open the script and its
secret; **Viewer** only lets them read.

## Updating the script

When `Code.gs` changes, paste the new version over the old one in **Extensions > Apps Script** and save,
then choose **Deploy > Manage deployments**, press the pencil, set **Version** to **New version** and
press **Deploy**. The URL and the secret stay the same, so nothing changes in Vercel. Do not use **New
deployment**: it gives a different URL.

New columns are added by themselves with the next enquiry. Existing rows are kept.

**15 December 2026:** this version adds Entry point, Ad or post and Page, and the rows for presses on
links. Update the script before the website's new version goes live: with the old script, those
presses would arrive as rows marked "New" with nothing to say what they are.

## Matching a WhatsApp chat to its row

A visitor who presses a WhatsApp button gets a message ending in a code, for example
`(Ref: WA-7K2Q9M)`. Search the sheet for it (Ctrl+F): it is the row's **Lead ID**. Then type the
person's name and number into that row and change its Status. The website never changes a link's row
once it is there, so what you type is safe. Visitors can delete the code, so some chats have none.

Each visitor adds at most one row for each kind of link in a visit. The landing form's message has no
code: its row already has the name and number.

## Links for social media and ads

Add these to the end of any link to the website. Keep to small letters and no spaces, so the same
source is always spelled the same way.

| Where the link goes | Add |
| --- | --- |
| Instagram bio | `?utm_source=instagram&utm_medium=social&utm_campaign=bio` |
| Facebook post | `?utm_source=facebook&utm_medium=social&utm_campaign=post-name` |
| TikTok bio | `?utm_source=tiktok&utm_medium=social&utm_campaign=bio` |
| Meta ads (the ad's **URL parameters** box, without the `?`) | `utm_source={{site_source_name}}&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}` |

The source stays with the visitor across the site, and for 90 days in the same browser. A later visit
from another tagged link replaces it.

## Using the sheet

| Column | What it holds |
| --- | --- |
| Received | When it was sent or pressed, Malaysian time |
| Entry point | How the enquiry came in (the table at the top) |
| Name to Details | The visitor's answers. For a link, Details says which button it was |
| Came from | The campaign's tags ("google / cpc"), else Google Ads, Facebook or Instagram, the linking site, or Direct |
| Campaign | The campaign's name, if the ad's link has `utm_campaign` |
| Ad or post | The ad's or post's name, if the link has `utm_content` |
| Google click ID | For reporting won projects back to Google Ads later |
| Page | The page it was sent from |
| Lead ID | How changed answers, and WhatsApp codes, find their row. Leave it alone |
| Status, Notes | Yours. Forms start as "New" and links as "Click only"; the website never changes these afterwards |

- If a visitor goes back, changes an answer and sends again, their row is updated. It is not added twice.
- To see only people with contact details, filter **Status** to leave out "Click only".
- For the landing form and the WhatsApp buttons, a row means the button was pressed, not that the
  message was sent. Compare with the chats.
- You can move columns and add your own. Do not rename the **Leads** tab. A renamed heading is added
  again as a new column with the next enquiry.
- The privacy notice says enquiries are normally deleted within two years of the last contact, so old
  rows need deleting.
- Share the sheet only with the people who answer enquiries.

## If no rows appear

Each failure is written to Vercel's logs, starting `[lead-sheet]`, without the visitor's details.
WhatsApp, calls and emails open for the visitor either way. The home and Contact forms tell the visitor
if their enquiry could not be saved, and offer ROUANG's phone and email instead.

| The log says | What to do |
| --- | --- |
| nothing at all | The two variables are missing, or the site has not been redeployed since they were added |
| `LEAD_SHEET_URL must be…` | Use the web app URL (`https://script.google.com/macros/s/…/exec`), not the sheet's or the editor's address |
| `"wrong secret"` | Run **setup** again: it shows the same secret. Copy it to Vercel and redeploy |
| `"run setup first"` | Run **setup** |
| `not the script's answer` | In **Deploy > Manage deployments**, set access to **Anyone**. Some company Google accounts do not allow this: their administrator has to |
