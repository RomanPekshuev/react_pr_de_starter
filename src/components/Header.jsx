export default function Header({ currentUser, onLogout, onNavigate, screen }) {
  const roleLabel =
    currentUser?.role === "admin"
      ? "Администратор"
      : currentUser?.role === "manager"
      ? "Менеджер"
      : "Клиент";

  return (
    <header className="topbar">
      <div className="brand" onClick={() => onNavigate("catalog")}>
        <img src="/logo.png" alt="Логотип" />
        <span>Шаг вперёд</span>
      </div>
      <div className="userpanel">
        {currentUser ? (
          <>
            <span>
              {currentUser.fio} ({roleLabel})
            </span>
            {(currentUser.role === "manager" || currentUser.role === "admin") &&
              screen !== "orders" && (
                <button
                  className="btn btn-primary"
                  onClick={() => onNavigate("orders")}
                >
                  Заказы
                </button>
              )}
            <button className="btn btn-danger" onClick={onLogout}>
              Выйти
            </button>
          </>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => onNavigate("login")}
          >
            Войти
          </button>
        )}
      </div>
    </header>
  );
}