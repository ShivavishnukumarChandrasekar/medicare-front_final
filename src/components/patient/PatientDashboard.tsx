import { PatientProfile, Appointment, MedicalRecord } from "../../services";
import PatientIDCard from "../PatientIDCard";
import { useState } from "react";
import MedicalReportModal from "./MedicalReportModal";
import { handleDownload } from "../../utils/pdfGenerator";

interface Props {
    profile: PatientProfile;
    appointments: Appointment[];
    records: MedicalRecord[];
    onQuickAction: (action: string) => void;
}

export default function PatientDashboard({ profile, appointments, records, onQuickAction }: Props) {
    const [selectedFollowUp, setSelectedFollowUp] = useState<MedicalRecord | null>(null);

    const upcoming = appointments
        .filter(a => a.status === 'upcoming')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

    const followUpReports = records
        .filter(r => (r.type as string) === 'Medical Follow Up')
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3);

    const recentRecords = [...records]
        .filter(r => (r.type as string) !== 'Medical Follow Up')
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 2);

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
            <div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                    Welcome back, {profile.name.split(' ')[0]} 👋
                </h2>
                <p style={{ color: '#64748b', marginBottom: '32px' }}>Here is what's happening with your health today.</p>

                {followUpReports.length > 0 && (
                    <div style={{ marginBottom: '32px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>🛡️ Medical Follow Up Reports</h3>
                            <button onClick={() => onQuickAction('records')} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontWeight: 500 }}>All History</button>
                        </div>
                        <div style={{ display: 'grid', gap: '12px' }}>
                            {followUpReports.map(report => (
                                <div key={report.id} style={{ background: '#f8fafc', padding: '16px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                        <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                            📋
                                        </div>
                                        <div>
                                            <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#0f172a' }}>{report.title}</h4>
                                            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>Reviewed by {report.details?.doctorName || 'Doctor'} • {report.date}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedFollowUp(report)}
                                        style={{ padding: '8px 16px', borderRadius: '8px', background: 'white', color: '#2563eb', border: '1px solid #dbeafe', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
                                    >
                                        View Details
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: '12px' }}>❤️</div>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>Blood Pressure</p>
                        <p style={{ margin: '4px 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>120/80</p>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: '12px' }}>⚖️</div>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>Weight</p>
                        <p style={{ margin: '4px 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>72 kg</p>
                    </div>
                    <div style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: '12px' }}>🩸</div>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>Blood Glucose</p>
                        <p style={{ margin: '4px 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>95 mg/dL</p>
                    </div>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0f172a', marginBottom: '16px' }}>Upcoming Appointment</h3>
                {upcoming ? (
                    <div style={{ background: 'white', padding: '24px', borderRadius: '20px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                            <div style={{ width: '60px', height: '60px', borderRadius: '12px', background: '#eff6ff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#2563eb', fontWeight: 700 }}>
                                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>{new Date(upcoming.date).toLocaleString('default', { month: 'short' })}</span>
                                <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>{new Date(upcoming.date).getDate()}</span>
                            </div>
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>{upcoming.doctorName}</h4>
                                <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#64748b' }}>{upcoming.specialty} • {upcoming.slot}</p>
                            </div>
                        </div>
                        <button onClick={() => onQuickAction('appointments')} style={{ padding: '8px 16px', borderRadius: '8px', background: '#f1f5f9', color: '#475569', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
                            Manage
                        </button>
                    </div>
                ) : (
                    <div style={{ background: '#f8fafc', padding: '32px', borderRadius: '20px', border: '1px dashed #cbd5e1', textAlign: 'center', marginBottom: '32px' }}>
                        <p style={{ color: '#64748b', marginBottom: '16px' }}>No upcoming appointments</p>
                        <button onClick={() => onQuickAction('doctors')} className="btn-primary" style={{ display: 'inline-block' }}>Book Now</button>
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>Recent Reports</h3>
                    <button onClick={() => onQuickAction('records')} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontWeight: 500 }}>View All</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                    {recentRecords.length > 0 ? recentRecords.map(rec => (
                        <div key={rec.id} onClick={() => onQuickAction('records')} style={{ background: 'white', padding: '16px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }} className="record-card-hover">
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                    {(rec.type as string) === 'Prescription' ? '💊' : ((rec.type as string) === 'Lab Report' ? '🧪' : ((rec.type as string) === 'Medical Follow Up' ? '📋' : '📄'))}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rec.title}</h4>
                                    <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>{rec.date}</p>
                                </div>
                            </div>
                            {rec.details && (
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {rec.details.notes}
                                </p>
                            )}
                        </div>
                    )) : (
                        <div style={{ gridColumn: '1 / -1', padding: '20px', textAlign: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #e2e8f0' }}>
                            No recent reports
                        </div>
                    )}
                </div>

            </div>

            <div>
                <div style={{ marginBottom: '24px' }}>
                    <PatientIDCard profile={profile} />
                </div>

                <div style={{ background: '#1e293b', borderRadius: '20px', padding: '24px', color: 'white' }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem' }}>Quick Actions</h3>
                    <div style={{ display: 'grid', gap: '12px' }}>
                        <button onClick={() => onQuickAction('doctors')} style={{ padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', transition: 'background 0.2s' }}>
                            <span>👨‍⚕️</span> Book Appointment
                        </button>
                        <button onClick={() => onQuickAction('records')} style={{ padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span>📤</span> Upload Report
                        </button>
                    </div>
                </div>
            </div>

            <MedicalReportModal
                record={selectedFollowUp}
                onClose={() => setSelectedFollowUp(null)}
                onDownload={handleDownload}
            />
        </div>
    );
}
