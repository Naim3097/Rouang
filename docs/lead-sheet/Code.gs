/**
 * ROUANG: the website's lead sheet.
 *
 * Lives inside the Google Sheet (Extensions > Apps Script). Paste this whole file there, run
 * setup() once, then deploy it as a web app. The steps are in docs/LEAD-SHEET.md of the website.
 *
 * The website (src/lib/enquiry/sheet.ts) posts each enquiry here with a shared secret, from every
 * entry point: its forms, and presses on its WhatsApp, phone and email links. A new lead adds a row.
 * The same lead sent again (the visitor changed an answer) updates its own row, found by its Lead
 * ID. Received, Status and Notes are never changed after the row is added, and a press on a link
 * never changes a row at all once it is there.
 *
 * Columns are found by their header, so they can be moved, and new ones added beside them. A header
 * below that is missing (from an older sheet, or renamed) is added again, so no lead is lost.
 */

const SHEET_NAME = "Leads";
const TIME_ZONE = "Asia/Kuala_Lumpur";

/** What the website sends, and the column each goes in. */
const FIELDS = [
  ["entry", "Entry point"],
  ["name", "Name"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["planning", "Planning"],
  ["property", "Property"],
  ["budget", "Budget"],
  ["start", "Start"],
  ["area", "Area"],
  ["details", "Details"],
  ["cameFrom", "Came from"],
  ["campaign", "Campaign"],
  ["content", "Ad or post"],
  ["gclid", "Google click ID"],
  ["page", "Page"],
  ["id", "Lead ID"],
];
const RECEIVED = "Received";
const LEAD_ID = "Lead ID";
const STATUS = "Status";
const NOTES = "Notes";
const HEADERS = [RECEIVED].concat(FIELDS.map((f) => f[1]), [STATUS, NOTES]);
const CLICK_ONLY = "Click only";
const STATUSES = ["New", CLICK_ONLY, "Contacted", "Meeting arranged", "Proposal sent", "Won", "Not going ahead", "Spam"];

/**
 * Run once, from the editor. Safe to run again: it keeps the rows and the secret, and shows the
 * secret again in the Execution log.
 */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  book.setSpreadsheetTimeZone(TIME_ZONE);
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME, 0);
  headers_(sheet);
  sheet.setFrozenRows(1);

  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty("SECRET");
  if (!secret) {
    secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
    props.setProperty("SECRET", secret);
  }
  console.log("The sheet is ready. LEAD_SHEET_SECRET for Vercel: " + secret);
}

/** One enquiry from the website. */
function doPost(e) {
  let lead = null;
  try {
    lead = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_({ ok: false, error: "unreadable" });
  }
  const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
  if (!secret) return reply_({ ok: false, error: "run setup first" });
  if (!lead || lead.secret !== secret) return reply_({ ok: false, error: "wrong secret" });
  if (!lead.id) return reply_({ ok: false, error: "no lead id" });

  // One at a time, so two enquiries arriving together never land on the same row.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(6000)) return reply_({ ok: false, error: "busy" });
  try {
    write_(lead);
    SpreadsheetApp.flush();
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

/** Opening the web app's address in a browser: shows that it is deployed, and nothing else. */
function doGet() {
  return ContentService.createTextOutput("The ROUANG lead sheet is running.");
}

/** The sheet's headers, in its own order, with any of ours that is missing added beside its neighbour. */
function headers_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    return HEADERS.slice();
  }
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map((h) => String(h).trim());
  HEADERS.forEach((header, i) => {
    if (headers.indexOf(header) >= 0) return;
    const after = i > 0 ? headers.indexOf(HEADERS[i - 1]) + 1 : 0;
    if (after > 0) sheet.insertColumnAfter(after);
    else sheet.insertColumnBefore(1);
    sheet.getRange(1, after + 1).setValue(header).setFontWeight("bold");
    headers.splice(after, 0, header);
  });
  return headers;
}

function write_(lead) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("run setup first");
  const headers = headers_(sheet);
  /** The column (from 1) under a header. */
  const column = (header) => headers.indexOf(header) + 1;

  const last = sheet.getLastRow();
  const ids = last > 1 ? sheet.getRange(2, column(LEAD_ID), last - 1, 1).getValues().map((r) => String(r[0])) : [];
  const known = ids.indexOf(String(lead.id));
  if (known >= 0) {
    // A link pressed again: the team may have filled the row in from the chat by now.
    if (lead.once) return;
    FIELDS.forEach(([key, header]) => sheet.getRange(known + 2, column(header)).setValue(text_(lead[key])));
    return;
  }

  const row = last + 1;
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 200);
  const values = headers.map(() => "");
  values[column(RECEIVED) - 1] = new Date();
  values[column(STATUS) - 1] = lead.once ? CLICK_ONLY : STATUSES[0];
  FIELDS.forEach(([key, header]) => (values[column(header) - 1] = text_(lead[key])));
  sheet.getRange(row, 1, 1, values.length).setValues([values]);
  sheet.getRange(row, column(RECEIVED)).setNumberFormat("d mmm yyyy, h:mm am/pm");
  const choices = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(true).build();
  sheet.getRange(row, column(STATUS)).setDataValidation(choices);
}

/**
 * A visitor's answer, kept exactly as typed. The leading apostrophe is Sheets' own mark for text
 * (it does not show in the cell): without it 012-345 6789 can lose its first 0, "1/2" becomes a
 * date, and an answer starting with = would run as a formula.
 */
function text_(value) {
  const s = value === null || value === undefined ? "" : String(value);
  return s ? "'" + s : "";
}

function reply_(answer) {
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}
