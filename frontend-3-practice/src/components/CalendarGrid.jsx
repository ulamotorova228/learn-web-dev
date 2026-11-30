import {
  WEEKDAYS_SHORT,
  TODAY,
  buildCalendarGrid,
  compareDates,
  isDateSelectable
} from '../data/date';

function CalendarGrid({ year, month, selectedDate, onDayClick }) {
  const weeks = buildCalendarGrid(year, month);

  return (
    <>
      <div className="calendar__weekdays">
        {WEEKDAYS_SHORT.map((day) => (
          <span key={day} className="weekday">{day}</span>
        ))}
      </div>

      <div className="calendar__days">
        {weeks.map((week) =>
          week.map((date) => {
            const isOtherMonth = date.getMonth() !== month;
            const selectable = !isOtherMonth && isDateSelectable(date, TODAY);
            const isSelected = !isOtherMonth && compareDates(date, selectedDate) === 0;

            let className = 'day';
            if (isOtherMonth) className += ' day--other';
            else if (!selectable) className += ' day--past';
            if (isSelected) className += ' day--selected';

            return (
              <button
                key={date.getTime()}
                className={className}
                type="button"
                disabled={!selectable}
                onClick={() => onDayClick(date)}
              >
                {date.getDate()}
              </button>
            );
          })
        )}
      </div>
    </>
  );
}

export default CalendarGrid;