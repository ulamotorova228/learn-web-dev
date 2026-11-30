// Чистые функции и данные. Они не зависят от React и не трогают DOM.

export const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

export const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];

// Индекс 0 = воскресенье (как в Date.getDay())
export const DAYS_OF_WEEK = [
  'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
  'Четверг', 'Пятница', 'Суббота'
];

export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

// Время приёма барбершопа: ежедневно с 10:00 до 21:00
export const SLOT_TIMES = [
  '10:00', '11:00', '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00', '18:00', '19:00'
];

const now = new Date();

// «Сегодня» — текущая дата без времени (00:00)
export const TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// Меньше нуля: a раньше b. Ноль: один и тот же день. Больше нуля: a позже b.
export function compareDates(a, b) {
  const x = a.getFullYear() * 10000 + a.getMonth() * 100 + a.getDate();
  const y = b.getFullYear() * 10000 + b.getMonth() * 100 + b.getDate();
  return x - y;
}

// Можно ли выбрать день: он не раньше «сегодня»
export function isDateSelectable(date, today) {
  return compareDates(date, today) >= 0;
}

// Сетка календаря: массив недель, в каждой 7 объектов Date (неделя с понедельника).
// В неделях бывают дни соседних месяцев.
export function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay.getDay() + 6) % 7;
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

  const weeks = [];
  let week = [];
  for (let i = 0; i < totalCells; i++) {
    week.push(new Date(year, month, 1 - offset + i));
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  return weeks;
}

// Занят ли слот. Расписание придуманное: зависит от даты и времени,
// поэтому на один и тот же день всегда выглядит одинаково.
function isSlotBusy(date, time, index) {
  // Сегодня уже прошедшее время занято
  if (compareDates(date, TODAY) === 0) {
    const hour = Number(time.split(':')[0]);
    if (hour <= now.getHours()) return true;
  }
  const seed = date.getDate() * 7 + date.getMonth() * 3 + index * 5;
  return seed % 10 < 3; // примерно 3 слота из 10 заняты
}

// Слоты выбранного дня: [{ time, busy }]
export function getSlotsForDate(date) {
  return SLOT_TIMES.map((time, index) => ({
    time,
    busy: isSlotBusy(date, time, index)
  }));
}

// День по умолчанию: ближайший (начиная с сегодня), где есть свободное время
function getDefaultDate() {
  for (let i = 0; i < 60; i++) {
    const date = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + i);
    if (getSlotsForDate(date).some((slot) => !slot.busy)) return date;
  }
  return TODAY;
}

export const DEFAULT_DATE = getDefaultDate();

// «17 октября»
export function formatDayMonth(date) {
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`;
}

// «Пятница, 17 октября 2026 • 12:00»
export function formatSelection(date, time) {
  const weekday = DAYS_OF_WEEK[date.getDay()];
  const text = `${weekday}, ${formatDayMonth(date)} ${date.getFullYear()}`;
  return time ? `${text} • ${time}` : `${text} • выберите время`;
}