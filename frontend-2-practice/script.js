'use strict';

/* =====================================================
   1. ДАННЫЕ
   ===================================================== */

const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];

// Индекс 0 = воскресенье (как в Date.getDay())
const DAYS_OF_WEEK = [
  'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
  'Четверг', 'Пятница', 'Суббота'
];

// Время приёма барбершопа: ежедневно с 10:00 до 21:00
const SLOT_TIMES = [
  '10:00', '11:00', '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00', '18:00', '19:00'
];

// «Сегодня» — текущая дата без времени (00:00)
const now = new Date();
const TODAY = new Date(now.getFullYear(), now.getMonth(), now.getDate());

/* =====================================================
   2. СОСТОЯНИЕ — то, что меняется при кликах
   ===================================================== */

// День по умолчанию: ближайший день (начиная с сегодня), где есть свободное время.
// Так при открытии страницы слоты никогда не пустые.
function getDefaultDate() {
  for (let i = 0; i < 60; i++) {
    const date = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + i);
    const hasFree = getSlotsForDate(date).some(function (slot) { return !slot.busy; });
    if (hasFree) return date;
  }
  return TODAY;
}

const defaultDate = getDefaultDate();

const state = {
  currentYear: defaultDate.getFullYear(),
  currentMonth: defaultDate.getMonth(),   // 0 = январь
  selectedDate: defaultDate,              // день по умолчанию
  selectedTime: null                      // время выбирает пользователь
};

/* =====================================================
   3. ЧИСТЫЕ ФУНКЦИИ (не трогают DOM)
   ===================================================== */

// Возвращает число: <0, если a раньше b; 0, если дни равны; >0, если a позже b
function compareDates(a, b) {
  const x = a.getFullYear() * 10000 + a.getMonth() * 100 + a.getDate();
  const y = b.getFullYear() * 10000 + b.getMonth() * 100 + b.getDate();
  return x - y;
}

// Можно ли выбрать день: он не раньше «сегодня»
function isDateSelectable(date, today) {
  return compareDates(date, today) >= 0;
}

// Строит сетку календаря: массив недель, в каждой 7 объектов Date.
// Неделя начинается с понедельника. В неделях бывают дни соседних месяцев.
function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay.getDay() + 6) % 7;   // сколько дней до понедельника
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

// Занят ли слот. Расписание придумано: оно зависит от даты и времени,
// поэтому на один и тот же день всегда выглядит одинаково.
function isSlotBusy(date, time, index) {
  // Сегодня уже прошедшее время занято
  if (compareDates(date, TODAY) === 0) {
    const hour = Number(time.split(':')[0]);
    if (hour <= now.getHours()) return true;
  }
  const seed = date.getDate() * 7 + date.getMonth() * 3 + index * 5;
  return seed % 10 < 3;   // примерно 3 слота из 10 заняты
}

// Список слотов выбранного дня: [{ time, busy }]
function getSlotsForDate(date) {
  return SLOT_TIMES.map((time, index) => ({
    time: time,
    busy: isSlotBusy(date, time, index)
  }));
}

function formatDayMonth(date) {
  return date.getDate() + ' ' + MONTHS_GENITIVE[date.getMonth()];
}

// «Пятница, 17 октября 2026 • 12:00»
function formatSelection(date, time) {
  const weekday = DAYS_OF_WEEK[date.getDay()];
  const text = weekday + ', ' + formatDayMonth(date) + ' ' + date.getFullYear();
  return time ? text + ' • ' + time : text + ' • выберите время';
}

/* =====================================================
   4. РЕНДЕР — собираем HTML строкой и вставляем через innerHTML
   ===================================================== */

const calendarMonthEl = document.querySelector('#calendar-month');
const calendarDaysEl = document.querySelector('#calendar-days');
const prevMonthBtn = document.querySelector('#prev-month');
const nextMonthBtn = document.querySelector('#next-month');
const slotsTitleEl = document.querySelector('#slots-title');
const slotsGridEl = document.querySelector('#slots-grid');
const summaryValueEl = document.querySelector('#summary-value');
const nextButtonEl = document.querySelector('#next-button');

function renderCalendar() {
  calendarMonthEl.textContent =
    MONTHS_NOMINATIVE[state.currentMonth] + ' ' + state.currentYear;

  // Нельзя листать в прошлое: стрелка «‹» неактивна в текущем месяце
  prevMonthBtn.disabled =
    state.currentYear === TODAY.getFullYear() &&
    state.currentMonth === TODAY.getMonth();

  const weeks = buildCalendarGrid(state.currentYear, state.currentMonth);
  let html = '';

  weeks.forEach(function (week) {
    week.forEach(function (date) {
      const isOtherMonth = date.getMonth() !== state.currentMonth;
      const selectable = !isOtherMonth && isDateSelectable(date, TODAY);
      const isSelected =
        !isOtherMonth && compareDates(date, state.selectedDate) === 0;

      let classes = 'day';
      if (isOtherMonth) classes += ' day--other';
      else if (!selectable) classes += ' day--past';
      if (isSelected) classes += ' day--selected';

      html +=
        '<button class="' + classes + '" type="button"' +
        ' data-year="' + date.getFullYear() + '"' +
        ' data-month="' + date.getMonth() + '"' +
        ' data-day="' + date.getDate() + '"' +
        (selectable ? '' : ' disabled') + '>' +
        date.getDate() + '</button>';
    });
  });

  calendarDaysEl.innerHTML = html;

  // Старые кнопки удалены, поэтому обработчики вешаем заново
  calendarDaysEl.querySelectorAll('.day:not(:disabled)').forEach(function (btn) {
    btn.addEventListener('click', onDayClick);
  });
}

function renderTimeSlots() {
  slotsTitleEl.textContent =
    'Свободное время на ' + formatDayMonth(state.selectedDate);

  const slots = getSlotsForDate(state.selectedDate);
  const hasFree = slots.some(function (slot) { return !slot.busy; });

  if (!hasFree) {
    slotsGridEl.innerHTML =
      '<p class="slots__empty">На этот день свободного времени нет. ' +
      'Выберите другую дату.</p>';
    return;
  }

  let html = '';
  slots.forEach(function (slot) {
    if (slot.busy) {
      html +=
        '<button class="slot slot--busy" type="button" disabled>' +
        '<span class="slot__time">' + slot.time + '</span>' +
        '<span class="slot__note">Занято</span></button>';
    } else {
      const selected = slot.time === state.selectedTime ? ' slot--selected' : '';
      html +=
        '<button class="slot' + selected + '" type="button"' +
        ' data-time="' + slot.time + '">' + slot.time + '</button>';
    }
  });

  slotsGridEl.innerHTML = html;

  slotsGridEl.querySelectorAll('.slot:not(:disabled)').forEach(function (btn) {
    btn.addEventListener('click', onTimeSlotClick);
  });
}

function updateBottomBar() {
  summaryValueEl.textContent =
    formatSelection(state.selectedDate, state.selectedTime);
  // «Далее» работает, только когда выбрано время
  nextButtonEl.disabled = !state.selectedTime;
}

function renderAll() {
  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

/* =====================================================
   5. ОБРАБОТЧИКИ
   ===================================================== */

function onDayClick(event) {
  // currentTarget — сама кнопка дня, а не вложенный элемент
  const data = event.currentTarget.dataset;
  state.selectedDate = new Date(
    Number(data.year), Number(data.month), Number(data.day)
  );
  state.selectedTime = null;   // при смене дня время сбрасываем
  renderAll();
}

function onTimeSlotClick(event) {
  state.selectedTime = event.currentTarget.dataset.time;
  renderTimeSlots();
  updateBottomBar();
}

function changeMonth(step) {
  state.currentMonth += step;
  if (state.currentMonth < 0) {
    state.currentMonth = 11;
    state.currentYear -= 1;
  } else if (state.currentMonth > 11) {
    state.currentMonth = 0;
    state.currentYear += 1;
  }
  renderCalendar();
}

function setupMonthNavigation() {
  prevMonthBtn.addEventListener('click', function () { changeMonth(-1); });
  nextMonthBtn.addEventListener('click', function () { changeMonth(1); });
}

function onNextClick() {
  if (!state.selectedTime) return;
  alert('Вы выбрали: ' + formatSelection(state.selectedDate, state.selectedTime));
}

/* =====================================================
   6. ИНИЦИАЛИЗАЦИЯ
   ===================================================== */

function init() {
  renderAll();
  setupMonthNavigation();
  nextButtonEl.addEventListener('click', onNextClick);
}

document.addEventListener('DOMContentLoaded', init);