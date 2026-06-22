import { Appointment } from "../../services";

interface Props {
    appointments: Appointment[];
    onSelect: (app: Appointment) => void;
    selectedId: string | null;
}

export default function PatientQueue({ appointments, onSelect, selectedId }: Props) {
    return (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>Patient Queue</h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>{appointments.length} upcoming</p>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
                {appointments.length === 0 ? (
                    <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                        No appointments today.
                    </div>
                ) : (
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {appointments.map(app => (
                            <li key={app.id}>
                                <button
                                    onClick={() => onSelect(app)}
                                    style={{
                                        width: '100%',
                                        textAlign: 'left',
                                        padding: '16px 20px',
                                        border: 'none',
                                        borderBottom: '1px solid #f1f5f9',
                                        background: selectedId === app.id ? '#eff6ff' : 'white',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <span style={{ fontWeight: 600, color: '#0f172a' }}>{app.slot}</span>
                                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>ID: {app.patientId}</span>
                                    </div>
                                    <div style={{ fontSize: '0.95rem', color: '#334155', fontWeight: 500 }}>{app.patientName || "Walk-in Patient"}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px', textTransform: 'capitalize' }}>{app.status}</div>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
