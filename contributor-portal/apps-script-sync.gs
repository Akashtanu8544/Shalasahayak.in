/**
 * Google Apps Script — Optional Backup Receiver for shalasahayak.in Contributor Portal
 *
 * Setup:
 * 1. Create a Google Sheet with two tabs named exactly: "Contributors" and "Revenue".
 * 2. Open Extensions -> Apps Script, paste this code, save.
 * 3. In Project Settings -> Script Properties, add:
 *      SHEETS_WEBHOOK_SECRET = <same random secret configured in Cloudflare Worker>
 * 4. Click Deploy -> New deployment -> Web app:
 *      Execute as: Me
 *      Who has access: Anyone
 * 5. Copy the resulting https://script.google.com/macros/s/.../exec URL and save it as
 *    Cloudflare Worker secret SHEETS_WEBHOOK_URL.
 *
 * NOTE: This receiver NEVER accepts or stores raw bank account numbers or IFSC codes.
 */

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var expectedSecret = props.getProperty('SHEETS_WEBHOOK_SECRET') || '';
    var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (!expectedSecret || !payload.webhook_secret || payload.webhook_secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: 'Unauthorized' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var type = String(payload.type || 'contributor');
    var row = payload.data || {};
    var now = new Date().toISOString();

    if (type === 'revenue') {
      var revSheet = getOrCreateSheet(ss, 'Revenue', [
        'Updated At',
        'Contributor ID',
        'Tool Slug',
        'Month',
        'Visits',
        'Clicks',
        'Gross INR',
        'Deductions INR',
        'Net INR',
        'Payout Status',
        'UTR Ref'
      ]);
      upsertRowByComposite(revSheet, 1, 2, 3, [
        now,
        sanitizeCell(row.contributor_id),
        sanitizeCell(row.tool_slug),
        sanitizeCell(row.month_year),
        Number(row.visits || 0),
        Number(row.clicks || 0),
        Number(row.gross_revenue_inr || 0),
        Number(row.deductions_inr || 0),
        Number(row.net_revenue_inr || 0),
        sanitizeCell(row.payout_status),
        sanitizeCell(row.payout_ref_utr)
      ]);
      return jsonResponse({ ok: true, sheet: 'Revenue' });
    }

    var cSheet = getOrCreateSheet(ss, 'Contributors', [
      'Updated At',
      'Contributor ID',
      'Full Name',
      'Email',
      'City / State',
      'Background',
      'Status',
      'Avg Rating',
      'App Channel',
      'Proposed Tool',
      'Payout Method',
      'Agreement Signed At',
      'Approved At'
    ]);

    upsertRowByKey(cSheet, 1, sanitizeCell(row.contributor_id), [
      now,
      sanitizeCell(row.contributor_id),
      sanitizeCell(row.full_name),
      sanitizeCell(row.email),
      sanitizeCell(row.city_state),
      sanitizeCell(row.background),
      sanitizeCell(row.status),
      row.avg_rating !== undefined && row.avg_rating !== null ? Number(row.avg_rating) : '',
      sanitizeCell(row.app_download_channel),
      sanitizeCell(row.proposed_tool_name),
      sanitizeCell(row.payout_method),
      sanitizeCell(row.signed_at),
      sanitizeCell(row.approved_at)
    ]);

    return jsonResponse({ ok: true, sheet: 'Contributors' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function upsertRowByKey(sheet, keyColIndex, keyValue, values) {
  if (!keyValue) return;
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][keyColIndex]) === keyValue) {
      sheet.getRange(i + 1, 1, 1, values.length).setValues([values]);
      return;
    }
  }
  sheet.appendRow(values);
}

function upsertRowByComposite(sheet, colA, colB, colC, values) {
  var targetKey = String(values[colA]) + '|' + String(values[colB]) + '|' + String(values[colC]);
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var rowKey = String(data[i][colA]) + '|' + String(data[i][colB]) + '|' + String(data[i][colC]);
    if (rowKey === targetKey) {
      sheet.getRange(i + 1, 1, 1, values.length).setValues([values]);
      return;
    }
  }
  sheet.appendRow(values);
}

/**
 * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR).
 */
function sanitizeCell(value) {
  var s = String(value === undefined || value === null ? '' : value);
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
