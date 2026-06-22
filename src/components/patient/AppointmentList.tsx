import { useState } from "react";
import { Appointment, Doctor, cancelAppointment, rescheduleAppointment } from "../../services";
import toast from 'react-hot-toast';

interface Props {
    appointments: Appointment[];
    doctors: Doctor[];
    onUpdate: () => void;
}

export default function AppointmentList({ appointments, doctors, onUpdate }: Props) {
    const [filter, setFilter] = useState<'upcoming' | 'history'>('upcoming');
    const [reschedulingId, setReschedulingId] = useState<string | null>(null);
    const [newDate, setNewDate] = useState<string>("");
    const [newSlot, setNewSlot] = useState<string>("");
    const [loading, setLoading] = useState(false);

    const filtered = appointments.filter(a => {
        if (filter === 'upcoming') return a.status === 'upcoming';
        return a.status !== 'upcoming';
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Newest first



    const [cancelReason, setCancelReason] = useState("");
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [rescheduleReason, setRescheduleReason] = useState("");

    const initiateCancel = (id: string) => {
        setCancellingId(id);
        setCancelReason("");
    };

    const confirmCancel = async () => {
        if (!cancellingId || !cancelReason) return;
        const toastId = toast.loading("Requesting cancellation...");
        try {
            const success = await cancelAppointment(cancellingId, cancelReason);
            if (success) {
                toast.success("Cancellation requested", { id: toastId });
                setCancellingId(null);
                onUpdate(); // Refresh list
            } else {
                toast.error("Failed to cancel", { id: toastId });
            }
        } catch (e) {
            toast.error("Error cancelling appointment", { id: toastId });
        }
    };

    const startReschedule = (app: Appointment) => {
        setReschedulingId(app.id);
        setNewDate(app.date);
        setNewSlot("");
        setRescheduleReason("");
    };

    const confirmReschedule = async () => {
        if (!reschedulingId || !newDate || !newSlot || !rescheduleReason) return;
        setLoading(true);
        const toastId = toast.loading("Requesting reschedule...");
        try {
            await rescheduleAppointment(reschedulingId, newDate, newSlot, rescheduleReason);
            toast.success("Reschedule Requested Successfully!", { id: toastId });
            setReschedulingId(null);
            onUpdate();
        } catch (e) {
            toast.error("Failed to reschedule", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    const getAvailableSlots = (doctorId: string) => {
        const doc = doctors.find(d => d.id === doctorId);
        return doc ? doc.availableSlots : [];
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>My Appointments</h2>
                <div style={{ display: 'flex', background: '#e2e8f0', padding: '4px', borderRadius: '10px' }}>
                    <button
                        onClick={() => setFilter('upcoming')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: filter === 'upcoming' ? 'white' : 'transparent',
                            color: filter === 'upcoming' ? '#0f172a' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            boxShadow: filter === 'upcoming' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'
                        }}
                    >
                        Upcoming
                    </button>
                    <button
                        onClick={() => setFilter('history')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: filter === 'history' ? 'white' : 'transparent',
                            color: filter === 'history' ? '#0f172a' : '#64748b',
                            fontWeight: 600,
                            cursor: 'pointer',
                            boxShadow: filter === 'history' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'
                        }}
                    >
                        History
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gap: '16px' }}>
                {filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px', background: 'white', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
                        <p style={{ color: '#94a3b8' }}>No {filter} appointments found.</p>
                    </div>
                ) : filtered.map(app => (
                    <div key={app.id} style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                <div style={{
                                    width: '64px', height: '64px', borderRadius: '12px',
                                    background: app.status === 'upcoming' ? '#eff6ff' : (app.status === 'completed' ? '#f0fdf4' : '#fef2f2'),
                                    color: app.status === 'upcoming' ? '#2563eb' : (app.status === 'completed' ? '#16a34a' : '#ef4444'),
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 700
                                }}>
                                    <span style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>{new Date(app.date).toLocaleString('default', { month: 'short' })}</span>
                                    <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>{new Date(app.date).getDate()}</span>
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>{app.doctorName}</h3>
                                    <p style={{ margin: '4px 0 0', color: '#64748b' }}>{app.specialty}</p>
                                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px', fontSize: '0.9rem', color: '#475569' }}>
                                        <span>🕒 {app.slot}</span>
                                        <span style={{ textTransform: 'capitalize', padding: '2px 8px', borderRadius: '4px', background: '#f1f5f9', fontSize: '0.8rem' }}>{app.status}</span>
                                        {app.pendingChange && (
                                            <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600 }}>
                                                Pending {app.pendingChange.type === 'cancel' ? 'Cancellation' : 'Reschedule'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {app.status === 'upcoming' && reschedulingId !== app.id && cancellingId !== app.id && !app.pendingChange && (
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <button
                                        onClick={() => startReschedule(app)}
                                        disabled={doctors.find(d => d.id === app.doctorId)?.status === 'offline'}
                                        style={{
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            border: '1px solid #cbd5e1',
                                            background: doctors.find(d => d.id === app.doctorId)?.status === 'offline' ? '#f1f5f9' : 'white',
                                            color: doctors.find(d => d.id === app.doctorId)?.status === 'offline' ? '#94a3b8' : '#475569',
                                            cursor: doctors.find(d => d.id === app.doctorId)?.status === 'offline' ? 'not-allowed' : 'pointer',
                                            fontWeight: 500
                                        }}
                                        title={doctors.find(d => d.id === app.doctorId)?.status === 'offline' ? 'Specialist is currently offline' : ''}
                                    >
                                        Reschedule
                                    </button>
                                    <button
                                        onClick={() => initiateCancel(app.id)}
                                        style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#ef4444', cursor: 'pointer', fontWeight: 500 }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}

                            {/* Cancellation Reason UI */}
                            {cancellingId === app.id && (
                                <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px dashed #e2e8f0' }}>
                                    <h4 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Cancellation Reason</h4>
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <input
                                            type="text"
                                            placeholder="Why are you cancelling?"
                                            value={cancelReason}
                                            onChange={(e) => setCancelReason(e.target.value)}
                                            style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                                        />
                                        <button
                                            onClick={confirmCancel}
                                            disabled={!cancelReason}
                                            style={{ padding: '8px 16px', borderRadius: '8px', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer' }}
                                        >
                                            Confirm
                                        </button>
                                        <button
                                            onClick={() => setCancellingId(null)}
                                            style={{ padding: '8px 16px', borderRadius: '8px', background: 'white', border: '1px solid #cbd5e1', color: '#475569', cursor: 'pointer' }}
                                        >
                                            Back
                                        </button>
                                    </div>
                                </div>
                            )}

                            {app.pendingChange && (
                                <div style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>
                                    Request sent to doctor. Reason: "{app.pendingChange.reason}"
                                </div>
                            )}
                        </div>

                        {/* Reschedule UI Inline */}
                        {reschedulingId === app.id && (
                            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px dashed #e2e8f0' }}>
                                <h4 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Pick a new time & details</h4>
                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: '#64748b' }}>Date</label>
                                        <input
                                            type="date"
                                            value={newDate}
                                            onChange={(e) => setNewDate(e.target.value)}
                                            style={{ padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: '#64748b' }}>Slot</label>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            {getAvailableSlots(app.doctorId).map(slot => (
                                                <button
                                                    key={slot}
                                                    onClick={() => setNewSlot(slot)}
                                                    style={{
                                                        padding: '8px',
                                                        borderRadius: '8px',
                                                        border: newSlot === slot ? '1px solid #2563eb' : '1px solid #cbd5e1',
                                                        background: newSlot === slot ? '#eff6ff' : 'white',
                                                        color: newSlot === slot ? '#2563eb' : '#64748b',
                                                        cursor: 'pointer',
                                                        fontSize: '0.85rem'
                                                    }}
                                                >
                                                    {slot}
                                                </button>
                                            ))}
                                            {getAvailableSlots(app.doctorId).length === 0 && <span style={{ color: '#94a3b8', padding: '8px' }}>No slots available</span>}
                                        </div>
                                    </div>
                                    <div style={{ width: '100%' }}>
                                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '4px', color: '#64748b' }}>Reason for Rescheduling</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Schedule conflict"
                                            value={rescheduleReason}
                                            onChange={(e) => setRescheduleReason(e.target.value)}
                                            style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
                                        <button
                                            onClick={confirmReschedule}
                                            disabled={!newDate || !newSlot || !rescheduleReason || loading}
                                            style={{ padding: '8px 16px', borderRadius: '8px', background: '#2563eb', color: 'white', border: 'none', cursor: 'pointer' }}
                                        >
                                            {loading ? "Saving..." : "Confirm Reschedule"}
                                        </button>
                                        <button
                                            onClick={() => setReschedulingId(null)}
                                            style={{ padding: '8px 16px', borderRadius: '8px', background: 'white', border: '1px solid #cbd5e1', color: '#475569', cursor: 'pointer' }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
