import { MedicalRecord } from "../../services";

interface Props {
    record: MedicalRecord | null;
    onClose: () => void;
    onDownload: (rec: MedicalRecord) => void;
}

export default function MedicalReportModal({ record, onClose, onDownload }: Props) {
    if (!record) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
        }} onClick={onClose}>
            <div style={{
                background: 'white',
                width: '100%',
                maxWidth: '600px',
                borderRadius: '24px',
                padding: '32px',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                position: 'relative'
            }} onClick={e => e.stopPropagation()}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '24px', right: '24px', background: '#f1f5f9', border: 'none', width: '32px', height: '32px', borderRadius: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    ✕
                </button>

                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '24px' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                        {(record.type as string) === 'Prescription' ? '💊' : ((record.type as string) === 'Lab Report' ? '🧪' : ((record.type as string) === 'Medical Follow Up' ? '📋' : '📄'))}
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, color: '#0f172a' }}>{record.title}</h3>
                        <p style={{ margin: '4px 0 0', color: '#64748b' }}>{record.type} • {record.date}</p>
                    </div>
                </div>

                {record.details ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                            <h4 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#1e293b' }}>Diagnosis & Notes</h4>
                            <p style={{ margin: 0, color: '#475569', lineHeight: 1.6 }}>{record.details.notes}</p>
                        </div>

                        {record.details.medicines && (
                            <div style={{ background: '#fdf4ff', padding: '20px', borderRadius: '16px', border: '1px solid #fae8ff' }}>
                                <h4 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#701a75' }}>Prescribed Medicines</h4>
                                <p style={{ margin: 0, color: '#86198f', fontWeight: 500 }}>{record.details.medicines}</p>
                            </div>
                        )}

                        {record.details.labTests && record.details.labTests.length > 0 && (
                            <div style={{ background: '#f0f9ff', padding: '20px', borderRadius: '16px', border: '1px solid #e0f2fe' }}>
                                <h4 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#0369a1' }}>Requested Lab Tests</h4>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {record.details.labTests.map((test, i) => (
                                        <span key={i} style={{ background: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', color: '#0284c7', border: '1px solid #bae6fd', fontWeight: 500 }}>
                                            {test}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {record.details.billedValue !== undefined && (
                            <div style={{ background: '#f0fdf4', padding: '20px', borderRadius: '16px', border: '1px solid #dcfce7', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: '#166534' }}>Billing Information</h4>
                                    <p style={{ margin: 0, color: '#15803d', fontSize: '1.1rem', fontWeight: 700 }}>₹{record.details.billedValue}</p>
                                </div>
                                <div style={{
                                    padding: '6px 14px',
                                    borderRadius: '20px',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    background: record.details.billingStatus === 'paid' ? '#dcfce7' : '#fef9c3',
                                    color: record.details.billingStatus === 'paid' ? '#166534' : '#854d0e',
                                    border: `1px solid ${record.details.billingStatus === 'paid' ? '#bbf7d0' : '#fef08a'}`
                                }}>
                                    {record.details.billingStatus === 'paid' ? '● Paid' : '○ Online Payment Pending'}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '16px' }}>
                        <p style={{ color: '#64748b', margin: 0 }}>This is an uploaded document. Please download to view content.</p>
                        <button
                            onClick={() => onDownload(record)}
                            style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '10px', background: '#2563eb', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                        >
                            Download Now
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
