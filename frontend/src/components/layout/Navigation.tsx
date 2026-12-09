import { NavLink, useNavigate } from "react-router-dom";
import type { CSSProperties } from "react";
import { useAuth } from "../../context/AuthContext";

const linkStyle = ({ isActive }: { isActive: boolean }): CSSProperties => ({
  display: "inline-block",
  padding: "8px 16px",
  borderRadius: "4px",
  textDecoration: "none",
  color: isActive ? "var(--renk-ana)" : "#fff",
  backgroundColor: isActive ? "#fff" : "transparent",
  fontWeight: "bold",
  border: "none",
});

function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Giriş yapılmışsa Yönetim, giriş yapılmamışsa Giriş ve Kayıt
  const menu = user
    ? [
        { to: "/", label: "Ana Sayfa" },
        { to: "/events", label: "Etkinlikler" },
        { to: "/admin", label: "Yönetim" },
      ]
    : [
        { to: "/", label: "Ana Sayfa" },
        { to: "/events", label: "Etkinlikler" },
        { to: "/login", label: "Giriş" },
        { to: "/register", label: "Kayıt" },
      ];

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="menu">
      <ul style={{ display: "flex", flexWrap: "wrap", alignItems: "center", listStyle: "none", gap: "10px", padding: 0, margin: 0 }}>
        {menu.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={item.to === "/"} style={linkStyle}>
              {item.label}
            </NavLink>
          </li>
        ))}
        {user && (
          <>
            <li style={{ color: "#fff", fontWeight: "bold", padding: "8px 0" }}>👤 {user.name}</li>
            <li>
              <button type="button" onClick={handleLogout}>Çıkış</button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navigation;
