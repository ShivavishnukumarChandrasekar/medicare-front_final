import { ReactNode } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { PatientProfile } from "../services";

const hospital = new URL("../assets/hospital.svg", import.meta.url).href;

interface Props {
    children: ReactNode;
    profile: PatientProfile | null;
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export default function PatientLayout({ children, profile, activeTab, onTabChange }: Props) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("userId");
        navigate("/login");
    };

    const menuItems = [
        { id: "dashboard", label: "Dashboard", icon: "📊" },
        { id: "doctors", label: "Find Doctors", icon: "👨‍⚕️" },
        { id: "appointments", label: "My Appointments", icon: "📅" },
    ];

    return (
        <div style={{ display: 'flex', height: '100vh', background: '#f8fafc', overflow: 'hidden' }}>
            {/* Sidebar */}
            <aside style={{
                width: '280px',
                background: 'white',
                borderRight: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 10
            }}>
                <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={hospital} alt="Logo" style={{ width: '32px' }} />
                    <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Medicare</h1>
                </div>

                <nav style={{ flex: 1, padding: '0 16px' }}>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {menuItems.map(item => (
                            <li key={item.id} style={{ marginBottom: '4px' }}>
                                <button
                                    onClick={() => onTabChange(item.id)}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        padding: '12px 16px',
                                        border: 'none',
                                        background: activeTab === item.id ? '#eff6ff' : 'transparent',
                                        color: activeTab === item.id ? '#2563eb' : '#64748b',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        fontSize: '0.95rem',
                                        fontWeight: activeTab === item.id ? 600 : 500,
                                        textAlign: 'left',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                                    {item.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                {profile && (
                    <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eff6ff', overflow: 'hidden' }}>
                                <img src={profile.imageUrl} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{profile.name}</p>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{profile.id}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            style={{
                                width: '100%',
                                padding: '8px',
                                border: '1px solid #e2e8f0',
                                background: 'white',
                                borderRadius: '8px',
                                color: '#ef4444',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                cursor: 'pointer'
                            }}
                        >
                            Sign Out
                        </button>
                    </div>
                )}
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    {children}
                </div>
            </main>
        </div>
    );
}
