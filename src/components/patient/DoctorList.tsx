import { useState } from "react";
import { Doctor, bookAppointment } from "../../services";
import toast from 'react-hot-toast';

interface Props {
    doctors: Doctor[];
    onBook: () => void; // Callback to refresh data
}

export default function DoctorList({ doctors, onBook }: Props) {
    const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
    const [bookingSlot, setBookingSlot] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);



    const handleBook = async () => {
        if (!selectedDoctor || !bookingSlot) return;

        // Final check before calling service
        const doctor = doctors.find(d => d.id === selectedDoctor);
        if (doctor?.status === 'offline') {
            toast.error("Specialist is offline. Booking cancelled.");
            setSelectedDoctor(null);
            return;
        }

        setLoading(true);
        const toastId = toast.loading("Booking appointment...");
        try {
            await bookAppointment(selectedDoctor, bookingSlot, "User"); // Mock user name
            toast.success("Appointment Booked Successfully!", { id: toastId });
            setSelectedDoctor(null);
            setBookingSlot(null);
            onBook();
        } catch (e: any) {
            toast.error(e.message || "Failed to book appointment", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', marginBottom: '24px' }}>Find a Doctor</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                {doctors.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                        <p style={{ fontSize: '1.2rem', color: '#64748b', margin: 0 }}>No specialists available at the moment.</p>
                    </div>
                ) : (
                    doctors.map(doc => (
                        <div key={doc.id} style={{
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '16px',
                            overflow: 'hidden',
                            transition: 'all 0.2s',
                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                            opacity: doc.status === 'offline' ? 0.75 : 1
                        }}>
                            <div style={{ padding: '24px', textAlign: 'center', position: 'relative' }}>
                                {doc.status === 'offline' && (
                                    <span style={{
                                        position: 'absolute',
                                        top: '12px',
                                        right: '12px',
                                        background: '#fee2e2',
                                        color: '#ef4444',
                                        fontSize: '0.65rem',
                                        padding: '2px 8px',
                                        borderRadius: '4px',
                                        fontWeight: 800
                                    }}>
                                        OFFLINE
                                    </span>
                                )}
                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 16px', overflow: 'hidden', filter: doc.status === 'offline' ? 'grayscale(1)' : 'none' }}>
                                    <img src={doc.imageUrl} alt={doc.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>{doc.name}</h3>
                                <p style={{ margin: '4px 0 8px', color: '#2563eb', fontWeight: 500, fontSize: '0.9rem' }}>{doc.specialty}</p>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', fontSize: '0.85rem', color: '#64748b' }}>
                                    <span>⭐ {doc.rating}</span>
                                    <span>•</span>
                                    <span>{doc.experience} exp</span>
                                </div>
                            </div>

                            <div style={{ padding: '16px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                                {selectedDoctor === doc.id ? (
                                    <div>
                                        <p style={{ margin: '0 0 12px', fontSize: '0.9rem', fontWeight: 600, color: '#475569' }}>Select a Slot</p>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '16px' }}>
                                            {doc.availableSlots.map(slot => (
                                                <button
                                                    key={slot}
                                                    onClick={() => setBookingSlot(slot)}
                                                    style={{
                                                        padding: '8px',
                                                        borderRadius: '8px',
                                                        border: bookingSlot === slot ? '1px solid #2563eb' : '1px solid #cbd5e1',
                                                        background: bookingSlot === slot ? '#eff6ff' : 'white',
                                                        color: bookingSlot === slot ? '#2563eb' : '#64748b',
                                                        cursor: 'pointer',
                                                        fontSize: '0.85rem'
                                                    }}
                                                >
                                                    {slot}
                                                </button>
                                            ))}
                                        </div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                                onClick={handleBook}
                                                className="btn-primary"
                                                disabled={!bookingSlot || loading}
                                                style={{ flex: 1, padding: '8px', fontSize: '0.9rem' }}
                                            >
                                                {loading ? "..." : "Confirm"}
                                            </button>
                                            <button
                                                onClick={() => { setSelectedDoctor(null); setBookingSlot(null); }}
                                                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', cursor: 'pointer' }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setSelectedDoctor(doc.id)}
                                        disabled={doc.status === 'offline'}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '10px',
                                            background: doc.status === 'offline' ? '#f1f5f9' : 'white',
                                            border: doc.status === 'offline' ? '1px solid #e2e8f0' : '1px solid #2563eb',
                                            color: doc.status === 'offline' ? '#94a3b8' : '#2563eb',
                                            fontWeight: 600,
                                            cursor: doc.status === 'offline' ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {doc.status === 'offline' ? 'Currently Offline' : 'Book Appointment'}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
