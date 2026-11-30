import { useState, useEffect } from 'react';
import Header from './components/Header';
import Steps from './components/Steps';
import Calendar from './components/Calendar';
import TimeSlots from './components/TimeSlots';
import BottomBar from './components/BottomBar';
import Footer from './components/Footer';
import { fetchToday, fetchSlots } from './api';
import { formatSelection } from './data/date';
import './styles/styles.css';

function App() {
  // «Сегодня» приходит с сервера. Пока null, данных ещё нет
  const [today, setToday] = useState(null);
  const [todayError, setTodayError] = useState(null);

  const [currentYear, setCurrentYear] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(null); // 0 = январь
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // Слоты: свои три состояния — данные, загрузка, ошибка
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState(null);

  // 1. При открытии страницы запрашиваем «сегодня» (один раз, поэтому [])
  useEffect(() => {
    let ignore = false;

    fetchToday()
      .then((data) => {
        if (ignore) return;
        const date = new Date(data.year, data.month, data.day);
        setToday(date);
        setCurrentYear(date.getFullYear());
        setCurrentMonth(date.getMonth());
        setSelectedDate(date); // день по умолчанию — «сегодня»
      })
      .catch((error) => {
        if (!ignore) setTodayError(error.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // 2. Слоты запрашиваем при каждой смене выбранного дня
  useEffect(() => {
    if (!selectedDate) return;

    // Защита от гонок: если день сменили до прихода ответа, сработает cleanup,
    // ignore станет true, и устаревший ответ будет проигнорирован
    let ignore = false;

    fetchSlots(selectedDate)
      .then((data) => {
        if (ignore) return;
        setSlots(data.slots);
        setSlotsLoading(false);
      })
      .catch((error) => {
        if (ignore) return;
        setSlotsError(error.message);
        setSlotsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [selectedDate]);

  function handleDayClick(date) {
    setSelectedDate(date);
    setSelectedTime(null);   // при смене дня время сбрасываем
    setSlotsLoading(true);   // сразу показываем «Загрузка слотов…»
    setSlotsError(null);
  }

  function handleTimeClick(time) {
    setSelectedTime(time);
  }

  function changeMonth(step) {
    // Date сама переносит месяц через границу года (декабрь + 1 = январь)
    const next = new Date(currentYear, currentMonth + step, 1);
    setCurrentYear(next.getFullYear());
    setCurrentMonth(next.getMonth());
  }

  function handleNext() {
    alert('Вы выбрали: ' + formatSelection(selectedDate, selectedTime));
  }

  // Пока «сегодня» не пришло: загрузка или ошибка вместо календаря
  if (!today) {
    return (
      <div className="page">
        <Header />
        <main className="main">
          <Steps current={3} />
          {todayError ? (
            <p className="status status--error">
              Не удалось загрузить данные: {todayError}. Попробуйте обновить страницу.
            </p>
          ) : (
            <p className="status">Загрузка…</p>
          )}
        </main>
        <Footer />
      </div>
    );
  }

  // Нельзя листать в прошлое: стрелка «‹» неактивна в месяце «сегодня»
  const canGoPrev = !(
    currentYear === today.getFullYear() && currentMonth === today.getMonth()
  );

  return (
    <div className="page">
      <Header />

      <main className="main">
        <Steps current={3} />

        <section className="intro">
          <a className="back-link" href="#">← Назад</a>
          <h1 className="title">Выберите дату и время</h1>
          <p className="subtitle">Стрижка + борода · 90 мин · Артём Волков</p>
        </section>

        <div className="booking">
          <Calendar
            year={currentYear}
            month={currentMonth}
            today={today}
            selectedDate={selectedDate}
            canGoPrev={canGoPrev}
            onPrev={() => changeMonth(-1)}
            onNext={() => changeMonth(1)}
            onDayClick={handleDayClick}
          />
          <TimeSlots
            date={selectedDate}
            slots={slots}
            loading={slotsLoading}
            error={slotsError}
            selectedTime={selectedTime}
            onTimeClick={handleTimeClick}
          />
        </div>

        <BottomBar date={selectedDate} time={selectedTime} onNext={handleNext} />
      </main>

      <Footer />
    </div>
  );
}

export default App;