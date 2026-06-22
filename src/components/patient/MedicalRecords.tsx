import { useState } from "react";
import { MedicalRecord, uploadMedicalRecord } from "../../services";
import toast from 'react-hot-toast';
import MedicalReportModal from "./MedicalReportModal";
import { handleDownload } from "../../utils/pdfGenerator";

interface Props {
    records: MedicalRecord[];
    onUpdate: () => void;
}



export default function MedicalRecords({ records, onUpdate }: Props) {
    const [uploading, setUploading] = useState(false);
    const [viewerRecord, setViewerRecord] = useState<MedicalRecord | null>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const toastId = toast.loading(`Uploading ${file.name}...`);
            setUploading(true);
            try {
                await uploadMedicalRecord(file);
                toast.success("Record uploaded successfully!", { id: toastId });
                onUpdate();
            } catch (error) {
                toast.error("Failed to upload record.", { id: toastId });
            } finally {
                setUploading(false);
                e.target.value = ''; // Reset input
            }
        }
    };



    return (
        <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Medical Records</h2>
                <label style={{
                    padding: '10px 20px',
                    background: '#2563eb',
                    color: 'white',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    opacity: uploading ? 0.7 : 1
                }}>
                    <span>{uploading ? "Uploading..." : "Upload New Record"}</span>
                    <input type="file" style={{ display: 'none' }} onChange={handleFileChange} disabled={uploading} />
                </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {records.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#64748b' }}>
                        No medical records found.
                    </div>
                ) : records.map(rec => (
                    <div key={rec.id} style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', transition: 'transform 0.2s' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                                {(rec.type as string) === 'Prescription' ? '💊' : ((rec.type as string) === 'Lab Report' ? '🧪' : ((rec.type as string) === 'Medical Follow Up' ? '📋' : '📄'))}
                            </div>
                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>{rec.date}</span>
                        </div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>{rec.title}</h3>
                        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 16px', fontWeight: 500 }}>{rec.type}</p>

                        <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
                            <button
                                onClick={() => handleDownload(rec)}
                                style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0', background: 'white', color: '#475569', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}
                            >
                                Download
                            </button>
                            <button
                                onClick={() => setViewerRecord(rec)}
                                style={{ flex: 1, padding: '10px', borderRadius: '10px', background: '#eff6ff', color: '#2563eb', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}
                            >
                                View
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Detailed View Modal */}
            <MedicalReportModal
                record={viewerRecord}
                onClose={() => setViewerRecord(null)}
                onDownload={handleDownload}
            />
        </div>
    );
}
