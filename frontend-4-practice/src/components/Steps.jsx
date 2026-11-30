const STEPS = ['Мастер', 'Услуга', 'Дата и время', 'Контакты', 'Подтверждение'];

// current — номер текущего шага (от 1)
function Steps({ current }) {
  return (
    <ol className="steps">
      {STEPS.map((label, index) => {
        const number = index + 1;

        let className = 'step';
        if (number < current) className += ' step--done';
        else if (number === current) className += ' step--current';

        return (
          <li key={label} className={className}>
            <span className="step__circle">{number < current ? '✓' : number}</span>
            <span className="step__label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default Steps;