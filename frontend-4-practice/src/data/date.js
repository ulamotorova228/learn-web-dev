// Чистые функции и данные. Они не зависят от React и не трогают DOM.
// «Сегодня» и слоты здесь больше не хранятся: их присылает сервер.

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