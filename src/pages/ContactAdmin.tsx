import { useState } from "react";
import { Link } from "react-router-dom";
import { submitContactRequest } from "../services";
import toast from "react-hot-toast";

export default function ContactAdmin() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await submitContactRequest(name, email, message);
            setSubmitted(true);
            setName("");
            setEmail("");
            setMessage("");
            toast.success("Message sent to admin!");
        } catch (error) {
            toast.error("Failed to send message. Please try again.");
        }
    };

    return (
        <div className="login-container">
            {/* Left Side - Visual (Reusing login visual for consistency) */}
            <div className="login-visual">
                <div className="visual-content">
                    <h1>Need Help?<br />We're Here.</h1>
                    <p>
                        Our administration team is dedicated to supporting you.
                        Reach out for account issues, technical support, or general inquiries.
                    </p>

                    <div className="glass-cards">
                        <div className="glass-card">
                            <h3>Technical Support</h3>
                            <p>support@medicare.com<br />+91-800-555-0102</p>
                        </div>
                        <div className="glass-card">
                            <h3>General Inquiry</h3>
                            <p>info@medicare.com<br />+91-800-555-0101</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="login-form-side">
                <div className="login-box">
                    <div className="login-header">
                        <h2>Contact Admin</h2>
                        <p>Send a message to our support team</p>
                    </div>

                    {submitted ? (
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
                            <h3 style={{ color: '#0f172a', marginBottom: '8px' }}>Message Sent!</h3>
                            <p style={{ color: '#64748b', marginBottom: '24px' }}>We'll get back to you shortly.</p>
                            <button
                                className="btn-primary"
                                onClick={() => setSubmitted(false)}
                                style={{ maxWidth: '200px' }}
                            >
                                Send another
                            </button>
                            <div style={{ marginTop: '24px' }}>
                                <Link to="/login" style={{ color: '#4f8cff', fontWeight: 600, textDecoration: 'none' }}>Back to Login</Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label>Full Name</label>
                                <div className="input-wrapper">
                                    <input
                                        type="text"
                                        placeholder="John Doe"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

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

                            <div className="input-group">
                                <label>Message</label>
                                <div className="input-wrapper">
                                    <textarea
                                        rows={4}
                                        placeholder="How can we help you?"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '12px',
                                            fontSize: '1rem',
                                            background: '#f8fafc',
                                            resize: 'none',
                                            fontFamily: 'inherit'
                                        }}
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn-primary" style={{ marginBottom: '16px' }}>
                                Send Message
                            </button>

                            <div style={{ textAlign: 'center' }}>
                                <Link to="/login" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem' }}>
                                    <span style={{ marginRight: '4px' }}>←</span> Back to Login
                                </Link>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
