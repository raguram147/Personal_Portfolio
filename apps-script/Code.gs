/**
 * Enquiry handler for raguramsundaravadivel.in
 *
 * Each enquiry from the website form is added as a row to the "Enquiries"
 * sheet and emailed to the owner of this script.
 *
 * Setup (once):
 *   1. Create a Google Sheet, then open Extensions > Apps Script.
 *   2. Replace the default code with this file and save.
 *   3. Run the "setup" function once and approve the permission prompt.
 *   4. Deploy > New deployment > Web app.
 *        Execute as: Me.   Who has access: Anyone.
 *   5. Copy the web app URL into FORM_ENDPOINT in settings.js.
 *
 * After any change to this code, use Deploy > Manage deployments > Edit >
 * New version, or the live form keeps running the old code.
 */

var SHEET_NAME = 'Enquiries';

var HEADERS = [
  'Received', 'Status', 'Name', 'Email', 'Company', 'Project type',
  'Details', 'Budget', 'Timeline', 'Agreement type', 'Agreement status',
  'Client approval', 'Next step', 'Notes', 'Page'
];

// The pipeline, in order. "Agreement signed" is the gate before any build work.
var STATUSES = [
  'New', 'Replied', 'Call booked', 'Proposal sent', 'Proposal approved',
  'Agreement sent', 'Agreement signed', 'In build', 'Delivered',
  'Lost', 'Not a fit'
];

var AGREEMENT_TYPES = ['Not decided', 'MOU', 'Service agreement'];
var AGREEMENT_STATUSES = ['Not sent', 'Sent', 'Signed by client', 'Signed by both'];
var APPROVALS = ['Waiting', 'Proposal approved', 'Milestone approved', 'Final handover approved'];

var LIMITS = { name: 120, email: 200, company: 160, need: 80, details: 3000, budget: 40, timeline: 40, page: 300 };

/** Run once from the editor: creates the sheet, headers and Status dropdown. */
function setup() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Run setup from the enquiry spreadsheet.');
  PropertiesService.getScriptProperties().setProperty('ENQUIRY_SPREADSHEET_ID', book.getId());
  var sheet = getSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);

  dropdown_(sheet, 2, STATUSES);
  dropdown_(sheet, 10, AGREEMENT_TYPES);
  dropdown_(sheet, 11, AGREEMENT_STATUSES);
  dropdown_(sheet, 12, APPROVALS);

  sheet.setColumnWidth(7, 420);
  sheet.getRange(2, 7, sheet.getMaxRows() - 1, 1).setWrap(true);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var p = (e && e.parameter) || {};

    // The hidden "website" field is left empty by people and filled by bots.
    if (p.website) return json_({ ok: true });

    var entry = {
      name: clean_(p.name, LIMITS.name),
      email: clean_(p.email, LIMITS.email),
      company: clean_(p.company, LIMITS.company),
      need: clean_(p.need, LIMITS.need),
      details: clean_(p.details, LIMITS.details),
      budget: clean_(p.budget, LIMITS.budget),
      timeline: clean_(p.timeline, LIMITS.timeline),
      page: clean_(p.page, LIMITS.page)
    };

    if (!entry.name || !entry.details || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(entry.email)) {
      return json_({ ok: false, error: 'invalid' });
    }

    getSheet_().appendRow([
      new Date(), 'New', cell_(entry.name), cell_(entry.email), cell_(entry.company),
      cell_(entry.need), cell_(entry.details), cell_(entry.budget), cell_(entry.timeline),
      'Not decided', 'Not sent', 'Waiting', '', '', cell_(entry.page)
    ]);

    // A row is already stored; an email failure should not invite duplicate
    // submissions. Inspect Apps Script executions if notifications fail.
    try { notify_(entry); } catch (mailError) { console.error(mailError); }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

/** Lets you open the web app URL in a browser to confirm it is deployed. */
function doGet() {
  return json_({ ok: true, service: 'enquiries' });
}

function notify_(entry) {
  var to = Session.getEffectiveUser().getEmail();
  var lines = [
    'New enquiry from the website.',
    '',
    'Name: ' + entry.name,
    'Email: ' + entry.email,
    'Company: ' + (entry.company || '(not given)'),
    'Project type: ' + entry.need,
    'Budget: ' + entry.budget,
    'Timeline: ' + entry.timeline,
    '',
    'Details:',
    entry.details,
    '',
    'Sheet: ' + getBook_().getUrl()
  ];
  MailApp.sendEmail({
    to: to,
    replyTo: entry.email,
    subject: ('New enquiry: ' + entry.name + ' (' + entry.need + ')').replace(/[\r\n]+/g, ' '),
    body: lines.join('\n')
  });
}

function dropdown_(sheet, column, values) {
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(values, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, column, sheet.getMaxRows() - 1, 1).setDataValidation(rule);
}

function getBook_() {
  var id = PropertiesService.getScriptProperties().getProperty('ENQUIRY_SPREADSHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  var book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Run setup from the enquiry spreadsheet before deploying.');
  return book;
}

function getSheet_() {
  var book = getBook_();
  return book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
}

/** Trims, removes control characters and caps the length. */
function clean_(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);
}

/** Stops text that begins with = + - or @ from being run as a spreadsheet formula. */
function cell_(text) {
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
