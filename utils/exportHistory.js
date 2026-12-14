function csvField(value) {
  const text = String(value);
  // Prevent user titles from being interpreted as spreadsheet formulas.
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function exportHistory(habits) {
  const rows = ['Habit,Frequency,Completed at (UTC)'];
  for (const habit of habits) {
    for (const date of habit.completionHistory) {
      rows.push([habit.title, habit.frequency, date.toISOString()].map(csvField).join(','));
    }
  }
  return rows.join('\r\n') + '\r\n';
}

module.exports = exportHistory;
