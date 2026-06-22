import { useState } from "react";
import { getMedicalRecordsForPatient, PatientProfile, searchPatients, MedicalRecord } from "../../services";
import toast from 'react-hot-toast';

interface Props {
    onStartConsultation?: (patient: PatientProfile) => void;
}

export default function PatientHistory({ onStartConsultation }: Props) {
    const [query, setQuery] = useState("");
    const [patient, setPatient] = useState<PatientProfile | null>(null);
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!query) return;
        setLoading(true);
        try {
            const results = await searchPatients(query);
            if (results.length > 0) {
                const p = results[0];
                setPatient(p);
                const recs = await getMedicalRecordsForPatient(p.id); // This needs to be implemented in services/index.ts or we filter there
                setRecords(recs);
                toast.success("Patient found");
            } else {
                toast.error("Patient not found");
                setPatient(null);
            }
        } catch (e) {
            toast.error("Search failed");
        } finally {
            setLoading(false);
        }
    };

    // Note: getMedicalRecordsForPatient was added in previous step service update

    return (
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', height: '100%', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.2rem', color: '#0f172a' }}>Patient History</h3>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <input
                    type="text"
                    placeholder="Search by Name or ID"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button
                    onClick={handleSearch}
                    disabled={loading}
                    style={{ padding: '10px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                    {loading ? "..." : "Search"}
                </button>
            </div>

            {patient ? (
                <div>
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '24px', padding: '20px', background: '#f8fafc', borderRadius: '12px', alignItems: 'flex-start' }}>
                        <img src={patient.imageUrl} alt={patient.name} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div style={{ flex: 1 }}>
                            <h4 style={{ margin: '0 0 4px', fontSize: '1.1rem', color: '#0f172a' }}>{patient.name}</h4>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>ID: {patient.id}</p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginTop: '12px', fontSize: '0.9rem', color: '#334155' }}>
                                <span>📱 {patient.phone}</span>
                                <span>🩸 {patient.bloodGroup}</span>
                                <span>🎂 {patient.dob}</span>
                                <span>🏠 {patient.address}</span>
                            </div>
                        </div>
                        {onStartConsultation && (
                            <button
                                onClick={() => onStartConsultation(patient)}
                                style={{
                                    padding: '10px 16px',
                                    background: '#2563eb',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Start Consultation
                            </button>
                        )}
                    </div>

                    <h4 style={{ fontSize: '1rem', color: '#0f172a', marginBottom: '12px' }}>Medical Records</h4>
                    {records.length === 0 ? (
                        <p style={{ color: '#94a3b8' }}>No records found.</p>
                    ) : (
                        <div style={{ display: 'grid', gap: '12px' }}>
                            {records.map(rec => (
                                <div key={rec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                    <div>
                                        <p style={{ margin: '0 0 4px', fontWeight: 500, color: '#0f172a' }}>{rec.title}</p>
                                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{rec.type} • {rec.date}</p>
                                    </div>
                                    <a href={rec.url} target="_blank" rel="noreferrer" style={{ fontSize: '0.9rem', color: '#2563eb', textDecoration: 'none' }}>View</a>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    Search for a patient to view details.
                </div>
            )}
        </div>
    );
}
