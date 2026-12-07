/**
 * Передвісники — автоматичне оновлення сум із банок monobank.
 *
 * Як поставити: Розширення → Apps Script → вставити цей код → Зберегти.
 * Потім у таблиці з'явиться меню «Передвісники»:
 *   • «Оновити суми зараз» — разовий запуск (перший раз Google попросить дозвіл);
 *   • «Увімкнути автооновлення» — запуск кожні 10 хвилин.
 *
 * Аркуш «Команди», колонки (перший рядок — заголовки):
 *   A дух | B банка (посилання) | C зібрано | D ціль | E учасників | F jarId (службове) | G оновлено | H статус
 * Скрипт пише лише в C, F, G, H (і в D, якщо ціль порожня, а в банці вона задана).
 *
 * monobank не має офіційного API для чужих банок. Скрипт використовує ті самі публічні
 * запити, що й сторінка send.monobank.ua; їх формат monobank може змінити без попередження.
 */

const SHEET = 'Команди';
const COL = { link: 2, raised: 3, goal: 4, jarId: 6, updated: 7, status: 8 };
const PAUSE_MS = 1500; // пауза між банками, щоб не впертися в ліміти monobank

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Передвісники')
    .addItem('Оновити суми зараз', 'updateJars')
    .addItem('Увімкнути автооновлення (кожні 10 хв)', 'installTrigger')
    .addItem('Вимкнути автооновлення', 'removeTriggers')
    .addToUi();
}

function updateJars() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET);
  if (!sh) throw new Error('Немає аркуша «' + SHEET + '»');
  const last = sh.getLastRow();
  if (last < 2) return;
  const rows = sh.getRange(2, 1, last - 1, COL.status).getValues();

  rows.forEach((r, i) => {
    const row = i + 2;
    const link = String(r[COL.link - 1] || '').trim();
    if (!link) return;
    try {
      let jarId = String(r[COL.jarId - 1] || '').trim();
      let info = null;
      if (!jarId) {
        const short = shortId_(link);
        if (!short) throw new Error('не схоже на посилання банки');
        const s = fetchShort_(short);
        jarId = s.longJarId;
        sh.getRange(row, COL.jarId).setValue(jarId);
        info = { amount: s.amount, goal: s.goal };
        Utilities.sleep(PAUSE_MS);
      }
      const full = fetchLong_(jarId);
      if (full) info = full;
      if (!info || info.amount == null) throw new Error('monobank не повернув суму');

      sh.getRange(row, COL.raised).setValue(info.amount / 100);
      if (!r[COL.goal - 1] && info.goal) sh.getRange(row, COL.goal).setValue(info.goal / 100);
      sh.getRange(row, COL.updated).setValue(new Date());
      sh.getRange(row, COL.status).setValue('ок');
    } catch (e) {
      sh.getRange(row, COL.status).setValue('помилка: ' + e.message);
    }
    Utilities.sleep(PAUSE_MS);
  });
}

/** https://send.monobank.ua/jar/AbC123xyz → AbC123xyz */
function shortId_(link) {
  const m = link.match(/send\.monobank\.ua\/(?:jar\/)?([A-Za-z0-9]+)/);
  return m ? m[1] : null;
}

/** Коротке посилання → довгий id банки (+ сума, якщо є). */
function fetchShort_(short) {
  const res = UrlFetchApp.fetch('https://send.monobank.ua/api/handler', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ c: 'hello', clientId: short, referer: '', Pc: Utilities.getUuid() }),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) throw new Error('send.monobank.ua ' + res.getResponseCode());
  const j = JSON.parse(res.getContentText());
  const longJarId = j.extJarId || j.longJarId;
  if (!longJarId) throw new Error('не знайшов id банки у відповіді');
  return { longJarId: longJarId, amount: j.jarAmount, goal: j.jarGoal };
}

/** Довгий id → сума й ціль у копійках. */
function fetchLong_(jarId) {
  const res = UrlFetchApp.fetch('https://api.monobank.ua/bank/jar/' + encodeURIComponent(jarId), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return null; // залишимо суму з короткого запиту, якщо вона була
  const j = JSON.parse(res.getContentText());
  return { amount: j.amount, goal: j.goal };
}

function installTrigger() {
  removeTriggers();
  ScriptApp.newTrigger('updateJars').timeBased().everyMinutes(10).create();
  updateJars();
  SpreadsheetApp.getActive().toast('Автооновлення увімкнено: кожні 10 хвилин');
}

function removeTriggers() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'updateJars')
    .forEach((t) => ScriptApp.deleteTrigger(t));
}
