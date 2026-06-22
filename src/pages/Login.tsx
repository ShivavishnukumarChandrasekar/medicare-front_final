import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, Role } from "../services";
const hospital = new URL("../assets/hospital.svg", import.meta.url).href;

// Icons
const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const TickIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default function Login() {
  const [email, setEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(false);
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const validateEmail = (val: string) => {
    setEmail(val);
    setIsEmailValid(val.includes("@") && val.includes("."));
  };

  const routeForRole = (role: Role) => {
    if (role === "patient") return "/appointments";
    if (role === "doctor") return "/consultation";
    if (role === "reception") return "/reception-billing";
    return "/admin-analytics";
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role") as Role | null;
    if (token && role) {
      navigate(routeForRole(role), { replace: true });
    }
  }, []);

  const submit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      if (!isEmailValid) {
        setError("Please enter a valid email address");
        setLoading(false);
        return;
      }
      const res = await login({ email, password });
      localStorage.setItem("token", res.token);
      localStorage.setItem("role", res.role);
      localStorage.setItem("userId", res.userId);

      navigate(routeForRole(res.role), { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Left Side - Visual */}
      <div className="login-visual">
        <div className="visual-content">
          <h1>Future of<br />Healthcare</h1>
          <p>
            Experience the next generation of medical management.
            Seamless appointments, instant reports, and world-class care at your fingertips.
          </p>

          <div className="glass-cards">
            <div className="glass-card">
              <h3>24/7 Support</h3>
              <p>Always connected with our emergency response team.</p>
            </div>
            <div className="glass-card">
              <h3>Smart Analytics</h3>
              <p>AI-driven insights for better health outcomes.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="login-form-side">
        <div className="login-box">
          <div className="brand-logo">
            <img src={hospital} alt="MediCare Logo" />
            <span>MediCare</span>
          </div>

          <div className="login-header">
            <h2>Welcome back</h2>
            <p>Please enter your details to sign in</p>
          </div>

          <form onSubmit={submit}>
            {error && (
              <div className="error-message">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                {error}
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <div className="input-icon-start">
                  <MailIcon />
                </div>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => validateEmail(e.target.value)}
                  disabled={loading}
                />
                {isEmailValid && (
                  <div className="input-icon-end valid-tick">
                    <TickIcon />
                  </div>
                )}
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-wrapper">
                <div className="input-icon-start">
                  <LockIcon />
                </div>
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <div 
                  className="input-icon-end"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOffIcon /> : <EyeIcon />}
                </div>
              </div>
            </div>

            <div className="actions">
              <label className="remember-me">
                <input
                  type="checkbox"
                  onChange={(e) => {
                    if (e.target.checked) localStorage.setItem("remember", "1");
                    else localStorage.removeItem("remember");
                  }}
                />
                <span>Remember for 30 days</span>
              </label>
              <a href="/reset" className="forgot-pass">Forgot password?</a>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {loading ? "Signing in..." : "Sign In to Dashboard"}
                {!loading && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                )}
              </span>
            </button>
          </form>

          <p style={{ marginTop: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
            System access is strictly monitored. <Link to="/contact-admin" style={{ color: '#0f172a', fontWeight: 600, textDecoration: 'none', borderBottom: '1.5px solid #e2e8f0' }}>Contact Admin</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
