import { useState } from "react";

export default function LoginPage({ users, onLogin, onBack }) {
  const [login, setLogin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!login.trim()) {
      setError("Введите логин");
      return;
    }
    const user = users.find((u) => u.login === login.trim());
    if (user) {
      onLogin(user);
    } else {
      setError("Пользователь с таким логином не найден");
    }
  };

  return (
    <div className="login-page">
      <button className="btn" onClick={onBack}>
        ← Назад
      </button>
      <h2>Вход в систему</h2>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          maxWidth: "300px",
        }}
      >
        <label>Логин (client1, manager1, admin1):</label>
        <input
          type="text"
          value={login}
          onChange={(e) => {
            setLogin(e.target.value);
            setError("");
          }}
          placeholder="Введите логин"
        />
        {error && <span className="field-error">{error}</span>}
        <button type="submit" className="btn btn-primary">
          Войти
        </button>
      </form>
    </div>
  );
}