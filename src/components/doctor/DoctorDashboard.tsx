import { useState, useEffect } from "react";
import PatientQueue from "./PatientQueue";
import ConsultationView from "./ConsultationView";
import PatientHistory from "./PatientHistory";
import AppointmentRequests from "./AppointmentRequests";
import DoctorNotifications from "./DoctorNotifications";
import { getDoctorAppointments, Appointment } from "../../services";
import { useNavigate } from "react-router-dom";

export default function DoctorDashboard() {
    const navigate = useNavigate();
    const doctorId = localStorage.getItem("userId") || "d4"; // Fallback for demo
    const [activeTab, setActiveTab] = useState<'consultation' | 'history' | 'requests'>('consultation');
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        loadQueue();
        const interval = setInterval(loadQueue, 5000); // Poll for updates
        return () => clearInterval(interval);
    }, [doctorId]);

    const loadQueue = async () => {
        const apps = await getDoctorAppointments(doctorId);
        setAppointments(apps);
        setPendingCount(apps.filter(a => a.pendingChange !== undefined).length);
    };

    const handleConsultationComplete = () => {
        loadQueue();
        setSelectedAppointment(null);
    };

    const startConsultationFromHistory = (patient: any) => {
        // Create a temporary appointment object for the consultation view
        const tempApp: Appointment = {
            id: "temp_" + Date.now(),
            doctorId: doctorId,
            doctorName: "Dr. Michael Ross", // Should ideally fetch from current doctor context
            specialty: "General Medicine",
            patientId: patient.id,
            patientName: patient.name,
            date: new Date().toISOString().split('T')[0],
            slot: "Walk-in",
            status: "upcoming"
        };
        setSelectedAppointment(tempApp);
        setActiveTab('consultation');
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("userId");
        navigate("/login");
    };

    return (
        <div style={{ display: 'flex', height: '100vh', background: '#f8fafc' }}>
            {/* Sidebar */}
            <div style={{ width: '260px', background: 'white', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', padding: '24px' }}>
                <div style={{ marginBottom: '40px' }}>
                    <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#2563eb' }}>MediCare</h1>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>Doctor Portal</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                    <button
                        onClick={() => setActiveTab('consultation')}
                        style={{
                            padding: '12px 16px',
                            textAlign: 'left',
                            borderRadius: '8px',
                            border: 'none',
                            background: activeTab === 'consultation' ? '#eff6ff' : 'transparent',
                            color: activeTab === 'consultation' ? '#2563eb' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            transition: 'all 0.2s'
                        }}
                    >
                        <span>🩺</span> Active Consultation
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        style={{
                            padding: '12px 16px',
                            textAlign: 'left',
                            borderRadius: '8px',
                            border: 'none',
                            background: activeTab === 'history' ? '#eff6ff' : 'transparent',
                            color: activeTab === 'history' ? '#2563eb' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            transition: 'all 0.2s'
                        }}
                    >
                        <span>📜</span> Patient History
                    </button>
                    <button
                        onClick={() => setActiveTab('requests')}
                        style={{
                            padding: '12px 16px',
                            textAlign: 'left',
                            borderRadius: '8px',
                            border: 'none',
                            background: activeTab === 'requests' ? '#eff6ff' : 'transparent',
                            color: activeTab === 'requests' ? '#2563eb' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            transition: 'all 0.2s'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                            <span>📩</span> Requests
                        </div>
                        {pendingCount > 0 && (
                            <span style={{ background: '#ef4444', color: 'white', fontSize: '0.75rem', padding: '2px 8px', borderRadius: '10px' }}>
                                {pendingCount}
                            </span>
                        )}
                    </button>
                </div>

                <button
                    onClick={logout}
                    style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#fee2e2',
                        color: '#ef4444',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginTop: 'auto'
                    }}
                >
                    <span>🚪</span> Logout
                </button>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <header style={{
                    height: '64px',
                    background: 'white',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    padding: '0 32px'
                }}>
                    <DoctorNotifications doctorId={doctorId} />
                </header>

                <main style={{ flex: 1, padding: '24px', overflow: 'hidden' }}>
                    {activeTab === 'consultation' ? (
                        <div style={{ display: 'flex', gap: '24px', height: '100%' }}>
                            <div style={{ width: '320px', flexShrink: 0 }}>
                                <PatientQueue
                                    appointments={appointments}
                                    onSelect={setSelectedAppointment}
                                    selectedId={selectedAppointment?.id || null}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <ConsultationView
                                    appointment={selectedAppointment}
                                    onComplete={handleConsultationComplete}
                                />
                            </div>
                        </div>
                    ) : activeTab === 'history' ? (
                        <div style={{ height: '100%' }}>
                            <PatientHistory onStartConsultation={startConsultationFromHistory} />
                        </div>
                    ) : (
                        <div style={{ height: '100%' }}>
                            <AppointmentRequests doctorId={doctorId} />
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
