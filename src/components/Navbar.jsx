import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../logo.png";
import "./Navbar.css";

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const location = useLocation();

  const links = [
    { to: "/produtos", label: "Produtos" },
    { to: "/promocoes", label: "Promoções" },
    { to: "/usuarios", label: "Usuários" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <img src={logo} alt="Mara Confeiteira" className="navbar-logo" />
      </div>
      <div className="navbar-links">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={location.pathname === l.to ? "active" : ""}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="navbar-user">
        <span>Olá, {usuario?.nome}</span>
        <button onClick={logout}>Sair</button>
      </div>
    </nav>
  );
}
