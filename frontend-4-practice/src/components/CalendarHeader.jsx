import CalendarHeader from './CalendarHeader';
import CalendarGrid from './CalendarGrid';

function Calendar({ year, month, today, selectedDate, canGoPrev, onPrev, onNext, onDayClick }) {
  return (
    <section className="card calendar">
      <CalendarHeader
        year={year}
        month={month}
        canGoPrev={canGoPrev}
        onPrev={onPrev}
        onNext={onNext}
      />
      <CalendarGrid
        year={year}
        month={month}
        today={today}
        selectedDate={selectedDate}
        onDayClick={onDayClick}
      />
    </section>
  );
}

export default Calendar;