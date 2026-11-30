import { MONTHS_NOMINATIVE } from '../data/date';

function CalendarHeader({ year, month, canGoPrev, onPrev, onNext }) {
  return (
    <div className="calendar__head">
      <h2 className="calendar__month">
        {MONTHS_NOMINATIVE[month]} {year}
      </h2>
      <div className="calendar__arrows">
        <button
          className="arrow"
          type="button"
          aria-label="Предыдущий месяц"
          disabled={!canGoPrev}
          onClick={onPrev}
        >
          ‹
        </button>
        <button
          className="arrow"
          type="button"
          aria-label="Следующий месяц"
          onClick={onNext}
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default CalendarHeader;