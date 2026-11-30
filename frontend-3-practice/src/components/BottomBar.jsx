import { formatSelection } from '../data/date';

function BottomBar({ date, time, onNext }) {
  return (
    <section className="summary">
      <div className="summary__text">
        <p className="summary__label">Вы выбрали</p>
        <p className="summary__value">{formatSelection(date, time)}</p>
      </div>
      {/* «Далее» работает, только когда выбрано время */}
      <button className="button" type="button" disabled={!time} onClick={onNext}>
        Далее
      </button>
    </section>
  );
}

export default BottomBar;