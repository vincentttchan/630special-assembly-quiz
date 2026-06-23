const SHEET_NAME = "回應資料";

const COLUMNS = [
  ["提交時間", "timestamp"],
  ["班別", "class"],
  ["學號", "student_no"],
  ["重複檢查鍵", "duplicate_key"],
  ["任務一答案", "station_1_answer"],
  ["任務一是否正確", "station_1_correct"],
  ["任務二答案", "station_2_answer"],
  ["任務二是否正確", "station_2_correct"],
  ["任務三答案", "station_3_answer"],
  ["任務三是否正確", "station_3_correct"],
  ["總分", "total_score"],
  ["問卷一選項", "survey_q1"],
  ["問卷一分數", "survey_q1_score"],
  ["問卷二選項", "survey_q2"],
  ["問卷二分數", "survey_q2_score"],
  ["問卷三選項", "survey_q3"],
  ["問卷三分數", "survey_q3_score"],
  ["問卷四選項", "survey_q4"],
  ["問卷四分數", "survey_q4_score"],
  ["裝置資料", "user_agent"],
];

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    validatePayload_(payload);
    const sheet = getResponseSheet_();
    ensureHeaders_(sheet);
    sheet.appendRow(COLUMNS.map((column) => {
      const key = column[1];
      if (key === "timestamp") return new Date();
      return payload[key] === undefined ? "" : payload[key];
    }));
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: String(error && error.message ? error.message : error) });
  }
}

function validatePayload_(payload) {
  const required = [
    "class",
    "student_no",
    "station_1_answer",
    "station_2_answer",
    "station_3_answer",
    "survey_q1",
    "survey_q2",
    "survey_q3",
    "survey_q4",
  ];
  required.forEach((key) => {
    if (payload[key] === undefined || payload[key] === "") {
      throw new Error("Missing required field: " + key);
    }
  });
}

function setupSheet() {
  const sheet = getResponseSheet_();
  ensureHeaders_(sheet);
}

function getResponseSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  return sheet;
}

function ensureHeaders_(sheet) {
  const headers = COLUMNS.map((column) => column[0]);
  const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const needsHeaders = headers.some((header, index) => current[index] !== header);
  if (!needsHeaders) return;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.setFrozenRows(1);
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
