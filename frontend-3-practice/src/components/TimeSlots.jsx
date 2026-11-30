import { formatDayMonth } from '../data/date';

function TimeSlots({ date, slots, selectedTime, onTimeClick }) {
  const hasFree = slots.some((slot) => !slot.busy);

  return (
    <section className="card slots">
      <h2 className="slots__title">Свободное время на {formatDayMonth(date)}</h2>

      <div className="slots__grid">
        {!hasFree ? (
          <p className="slots__empty">
            На этот день свободного времени нет. Выберите другую дату.
          </p>
        ) : (
          slots.map((slot) =>
            slot.busy ? (
              <button key={slot.time} className="slot slot--busy" type="button" disabled>
                <span className="slot__time">{slot.time}</span>
                <span className="slot__note">Занято</span>
              </button>
            ) : (
              <button
                key={slot.time}
                className={slot.time === selectedTime ? 'slot slot--selected' : 'slot'}
                type="button"
                onClick={() => onTimeClick(slot.time)}
              >
                {slot.time}
              </button>
            )
          )
        )}
      </div>

      <ul className="legend">
        <li className="legend__item"><span className="legend__mark legend__mark--free"></span>Свободно</li>
        <li className="legend__item"><span className="legend__mark legend__mark--selected"></span>Выбрано</li>
        <li className="legend__item"><span className="legend__mark legend__mark--busy"></span>Занято</li>
      </ul>
    </section>
  );
}

export default TimeSlots;