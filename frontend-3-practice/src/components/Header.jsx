const MENU = ['Услуги', 'Галерея', 'Команда', 'Отзывы', 'Контакты'];

function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <a className="logo" href="#">ДУБ &amp; БРИТВА</a>
        <nav className="menu">
          {MENU.map((item) => (
            <a key={item} className="menu__link" href="#">{item}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;