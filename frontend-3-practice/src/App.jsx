import { useState } from 'react';
import Header from './components/Header';
import Steps from './components/Steps';
import Calendar from './components/Calendar';
import TimeSlots from './components/TimeSlots';
import BottomBar from './components/BottomBar';
import Footer from './components/Footer';
import { DEFAULT_DATE, TODAY, getSlotsForDate, formatSelection } from './data/date';
import './styles/styles.css';

function App() {
  // Состояние: всё, что меняется при кликах
  const [currentYear, setCurrentYear] = useState(DEFAULT_DATE.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(DEFAULT_DATE.getMonth()); // 0 = январь
  const [selectedDate, setSelectedDate] = useState(DEFAULT_DATE);
  const [selectedTime, setSelectedTime] = useState(null);

  // Слоты не храним в состоянии: они вычисляются из выбранного дня
  const slots = getSlotsForDate(selectedDate);

  // Нельзя листать в прошлое: стрелка «‹» неактивна в текущем месяце
  const canGoPrev = !(
    currentYear === TODAY.getFullYear() && currentMonth === TODAY.getMonth()
  );

  function handleDayClick(date) {
    setSelectedDate(date);
    setSelectedTime(null); // при смене дня время сбрасываем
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
            selectedDate={selectedDate}
            canGoPrev={canGoPrev}
            onPrev={() => changeMonth(-1)}
            onNext={() => changeMonth(1)}
            onDayClick={handleDayClick}
          />
          <TimeSlots
            date={selectedDate}
            slots={slots}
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