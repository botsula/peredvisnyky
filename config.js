/* =====================================================================
   НАЛАШТУВАННЯ САЙТУ — усе, що треба міняти, тут.
   Після зміни просто збережіть файл на GitHub, сайт оновиться за ~1 хв.
   ===================================================================== */
window.SITE_CONFIG = {

  /* --- Google Форми ------------------------------------------------- */
  // Форма «Доєднатись до команди». Посилання з кнопки «Надіслати» → «Посилання» у Google Формі.
  joinTeamFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSenkjwRzXc3RhtYr3hTrU1686OQczWrbRyny20VGtZanBL5ag/viewform",
  // Форма «Відкрити свою команду».
  newTeamFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSenkjwRzXc3RhtYr3hTrU1686OQczWrbRyny20VGtZanBL5ag/viewform",
  // Кнопка «Доєднатись» унизу сторінки (можна ту саму, що й joinTeamFormUrl).
  joinFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSenkjwRzXc3RhtYr3hTrU1686OQczWrbRyny20VGtZanBL5ag/viewform",

  // Щоб у формі одразу був вибраний дух: номер поля «Дух / команда» у кожній формі.
  // Як дізнатись: у формі ⋮ → «Отримати попередньо заповнене посилання», впишіть будь-що
  // в поле, натисніть «Отримати посилання» — у ньому буде «entry.123456789=...».
  // Залиште "" — і форма відкриється без підстановки.
  joinTeamFieldEntry: "entry.273359482",
  newTeamFieldEntry: "entry.273359482",

  /* --- Статистика ----------------------------------------------------- */
  // Google Таблиця → Файл → Поділитися → Опублікувати в інтернеті → аркуш → CSV.
  // Вставте сюди те посилання (закінчується на output=csv).
  // Заготовка таблиці й скрипт для банок monobank — у папці google-sheets/ (див. README там).
  // Аркуш «Збір»: дві колонки «показник» і «значення», рядки як у data/stats-sample.csv.
  statsCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTI0v9cIshO63N_9sv_JWgSuUbLFtxQpJnlPlXPIFNyMAqNStxlkyxLvg6lNPwZ-3uOJDphe9QqNfSc/pub?gid=1398734995&single=true&output=csv",

  // Другий аркуш тієї ж таблиці — по духах (теж «Опублікувати в інтернеті» → цей аркуш → CSV).
  // Колонки: дух, зібрано, ціль, учасників (див. data/teams-sample.csv).
  // Рядок є і «зібрано» заповнене → у духа є команда: під карткою стан збору й кнопка «Доєднатись».
  // Рядка немає → команди ще нема: під карткою кнопка «Відкрити свою команду».
  // Відсоток = зібрано / ціль. Якщо ціль порожня — береться teamGoalDefault.
  teamsCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTI0v9cIshO63N_9sv_JWgSuUbLFtxQpJnlPlXPIFNyMAqNStxlkyxLvg6lNPwZ-3uOJDphe9QqNfSc/pub?gid=76471224&single=true&output=csv",
  teamGoalDefault: 40000,
  // Загальна ціль збору — на випадок, якщо аркуш «Збір» не прочитався (тоді суми рахуються з «Команд»).
  totalGoal: 1000000,

  /* --- Відеозвернення ------------------------------------------------ */
  // Файл у assets/video/ АБО посилання на YouTube (тоді вставиться плеєр YouTube).
  video: "assets/video/zvernennia.mp4",
  videoPoster: "assets/video/poster.jpg",

  /* --- Тексти ----------------------------------------------------------- */
  goalItems: [
    ["2", "автомобілі"],
    ["",  "генератор"],
    ["",  "ремонт автомобіля"],
    ["5", "зарядних станцій"],
  ],

  /* --- Духи ------------------------------------------------------------ */
  // card: картинка лицьового боку (assets/cards/...). Якщо картки ще немає — залиште "",
  // тоді покажеться сорочка з емблемою духа.
  groups: {
    "Домашні": "#ff9614",
    "Лісові":  "#32f05a",
    "Птахи":   "#2adce0",
    "Міфічні": "#a846ff",
  },
  spirits: [
    { name: "Домовик",   gen: "Домовика",   group: "Домашні", emblem: "domovyk",      card: "domovyk" },
    { name: "Покутній",  gen: "Покутнього", group: "Домашні", emblem: "pokutnii",     card: "pokutnii" },
    { name: "Сприйя",    gen: "Сприйї",     group: "Домашні", emblem: "spryia",       card: "spryia" },
    { name: "Відогонь",  gen: "Відогоня",   group: "Домашні", emblem: "vidohon",      card: "vidohon" },
    { name: "Лісовик",   gen: "Лісовика",   group: "Лісові",  emblem: "lisovyk",      card: "lisovyk" },
    { name: "Чугайстер", gen: "Чугайстра",  group: "Лісові",  emblem: "chuhaister",   card: "chuhaister" },
    { name: "Спориш",    gen: "Спориша",    group: "Лісові",  emblem: "sporysh",      card: "sporysh" },
    { name: "Жар-птиця", gen: "Жар-птиці",  group: "Птахи",   emblem: "zhar-ptytsia", card: "zhar-ptytsia" },
    { name: "Гамаюн",    gen: "Гамаюна",    group: "Птахи",   emblem: "hamaiun",      card: "hamaiun" },
    { name: "Лелека",    gen: "Лелеки",     group: "Птахи",   emblem: "leleka",       card: "leleka" },
    { name: "Грифон",    gen: "Грифона",    group: "Міфічні", emblem: "hryfon",       card: "hryfon" },
    { name: "Каган",     gen: "Кагана",     group: "Міфічні", emblem: "kahan",        card: "kahan" },
  ],
};
