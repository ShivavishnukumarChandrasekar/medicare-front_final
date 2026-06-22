import { Link, useLocation, useNavigate } from "react-router-dom";
import { ReactNode } from "react";
import { Role } from "../services";

type Props = {
  children: ReactNode;
};

export default function Layout({ children }: Props) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = (localStorage.getItem("role") as Role | null) ?? null;
  const isAuthRoute = pathname === "/login" || pathname === "/reset";
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    navigate("/login");
  };
  return (
    <div className="app">
      {!isAuthRoute && role !== "patient" && role !== "doctor" && role !== "admin" && role !== "reception" && (
        <header className="header">
          <h1>MediCare</h1>
          <nav className="nav">
            {!token ? (
              <Link className={pathname === "/login" ? "active" : ""} to="/login">Login</Link>
            ) : (
              <>

                {(role === "reception") && (
                  <Link className={pathname === "/reception-billing" ? "active" : ""} to="/reception-billing">Reception & Billing</Link>
                )}
                {(role === "admin") && (
                  <Link className={pathname === "/admin-analytics" ? "active" : ""} to="/admin-analytics">Admin & Analytics</Link>
                )}
                <button onClick={logout}>Logout</button>
              </>
            )}
          </nav>
        </header>
      )}
      <main className="main">{children}</main>
    </div>
  );
}
