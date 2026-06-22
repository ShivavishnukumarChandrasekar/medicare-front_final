import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { sendMockOtp, verifyMockOtp, resetPasswordWithOtp } from "../services";

const hospital = new URL("../assets/hospital.svg", import.meta.url).href;

type Step = "EMAIL" | "OTP" | "NEW_PASSWORD" | "SUCCESS";

export default function ResetPassword() {
  const [step, setStep] = useState<Step>("EMAIL");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      if (!email.includes("@")) throw new Error("Invalid email");
      const res = await sendMockOtp(email);
      if (res.ok) {
        setMessage(res.message);
        setStep("OTP");
      }
    } catch (err: any) {
      setError(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const valid = await verifyMockOtp(email, otp);
      if (valid) {
        setStep("NEW_PASSWORD");
        setMessage(null);
      } else {
        setError("Invalid OTP. Please try again.");
      }
    } catch (err) {
      setError("Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (newPassword.length < 6) throw new Error("Password must be at least 6 characters");
      const success = await resetPasswordWithOtp(email, newPassword);
      if (success) {
        setStep("SUCCESS");
      } else {
        setError("Failed to update password. User not found.");
      }
    } catch (err: any) {
      setError(err.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Visual Side */}
      <div className="login-visual">
        <div className="visual-content">
          <h1>Secure<br />Account Reset</h1>
          <p>
            Lost your password? No worries. Verify your identity with a secure OTP and get back to managing your health.
          </p>
          <div className="glass-cards">
            <div className="glass-card">
              <h3>Secure Verification</h3>
              <p>We use industry standard encryption to protect your data.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="login-form-side">
        <div className="login-box">

          {step === "EMAIL" && (
            <>
              <div className="login-header">
                <h2>Forgot Password?</h2>
                <p>Enter your email to receive a verification code.</p>
              </div>
              <form onSubmit={handleSendOtp}>
                {error && <div className="error-message">{error}</div>}
                <div className="input-group">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </form>
            </>
          )}

          {step === "OTP" && (
            <>
              <div className="login-header">
                <h2>Check your Email</h2>
                <p>We sent a code to <b>{email}</b></p>
              </div>
              <form onSubmit={handleVerifyOtp}>
                {message && <div style={{ background: '#dcfce7', color: '#166534', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>{message}</div>}
                {error && <div className="error-message">{error}</div>}
                <div className="input-group">
                  <label>Enter 6-digit OTP</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      placeholder="e.g. 123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      maxLength={6}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Verifying..." : "Verify Code"}
                </button>
                <div style={{ marginTop: 16, textAlign: 'center' }}>
                  <button type="button" onClick={() => setStep("EMAIL")} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', textDecoration: 'underline' }}>
                    Change Email
                  </button>
                </div>
              </form>
            </>
          )}

          {step === "NEW_PASSWORD" && (
            <>
              <div className="login-header">
                <h2>Reset Password</h2>
                <p>Create a new strong password.</p>
              </div>
              <form onSubmit={handleResetPassword}>
                {error && <div className="error-message">{error}</div>}
                <div className="input-group">
                  <label>New Password</label>
                  <div className="input-wrapper">
                    <input
                      type="password"
                      placeholder="Min 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </form>
            </>
          )}

          {step === "SUCCESS" && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: '#dcfce7',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                color: '#16a34a'
              }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <h3 style={{ color: '#0f172a', marginBottom: '8px' }}>Password Reset!</h3>
              <p style={{ color: '#64748b', marginBottom: '24px' }}>Your password has been successfully updated.</p>
              <Link
                to="/login"
                className="btn-primary"
                style={{ display: 'inline-block', textDecoration: 'none', maxWidth: '200px' }}
              >
                Back to Login
              </Link>
            </div>
          )}

          {step !== "SUCCESS" && (
            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <Link to="/login" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem' }}>
                <span style={{ marginRight: '4px' }}>←</span> Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
