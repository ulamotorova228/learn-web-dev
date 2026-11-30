// Запросы к имитационному серверу (он перехватывает /api/* в Vite)

async function request(url) {
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    // fetch сам падает, только если нет связи с сервером
    throw new Error('Нет связи с сервером');
  }

  // Ответы 404/500 не бросают ошибку сами, их надо проверять вручную
  if (!response.ok) {
    throw new Error('Сервер вернул ошибку ' + response.status);
  }

  return response.json();
}

// «Сегодня» с сервера: { day, month, year }, month 0-индексный
export function fetchToday() {
  return request('/api/booking/today');
}

// Слоты на дату: { date, slots }. Принимает Date или { day, month, year }
export function fetchSlots(date) {
  const d = date instanceof Date
    ? { day: date.getDate(), month: date.getMonth(), year: date.getFullYear() }
    : date;
  return request('/api/slots?day=' + d.day + '&month=' + d.month + '&year=' + d.year);
}