import { formatDayMonth } from '../data/date';

// Три состояния запроса: loading (грузится), error (ошибка), иначе данные
function TimeSlots({ date, slots, loading, error, selectedTime, onTimeClick }) {
  function renderContent() {
    if (loading) {
      return <p className="slots__status">Загрузка слотов…</p>;
    }

    if (error) {
      return <p className="slots__status slots__status--error">Не удалось загрузить слоты: {error}</p>;
    }

    if (!slots.some((slot) => slot.available)) {
      return <p className="slots__status">На этот день свободного времени нет. Выберите другую дату.</p>;
    }

    return slots.map((slot) =>
      slot.available ? (
        <button
          key={slot.time}
          className={slot.time === selectedTime ? 'slot slot--selected' : 'slot'}
          type="button"
          onClick={() => onTimeClick(slot.time)}
        >
          {slot.time}
        </button>
      ) : (
        <button key={slot.time} className="slot slot--busy" type="button" disabled>
          <span className="slot__time">{slot.time}</span>
          <span className="slot__note">Занято</span>
        </button>
      )
    );
  }

  return (
    <section className="card slots">
      <h2 className="slots__title">Свободное время на {formatDayMonth(date)}</h2>

      <div className="slots__grid">{renderContent()}</div>

      <ul className="legend">
        <li className="legend__item"><span className="legend__mark legend__mark--free"></span>Свободно</li>
        <li className="legend__item"><span className="legend__mark legend__mark--selected"></span>Выбрано</li>
        <li className="legend__item"><span className="legend__mark legend__mark--busy"></span>Занято</li>
      </ul>
    </section>
  );
}

export default TimeSlots;