import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ConnectWallet from "./ConnectWallet.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <header className="navbar">
        <nav className="user">
          <Link to="/">Contract Manager</Link>
          {user && <Link to="/verify">Verify invoice</Link>}
        </nav>
        <ConnectWallet />
        {user && (
          <div className="user">
            <span>
              {user.name} ({user.role})
            </span>
            <button className="secondary" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
