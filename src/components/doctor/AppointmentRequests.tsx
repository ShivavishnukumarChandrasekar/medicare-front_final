import { useState, useEffect } from "react";
import { Appointment, approveAppointmentChange, denyAppointmentChange, getAppointments } from "../../services";
import toast from 'react-hot-toast';

interface Props {
    doctorId: string;
}

export default function AppointmentRequests({ doctorId }: Props) {
    const [requests, setRequests] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(false);

    const loadRequests = async () => {
        setLoading(true);
        // Requirement: "Cancellations made to any doctor should come to the request tab"
        // So we fetch ALL appointments and filter for any pending change.
        const apps = await getAppointments();
        const pending = apps.filter(a => a.pendingChange !== undefined);
        setRequests(pending);
        setLoading(false);
    };

    useEffect(() => {
        loadRequests();
        const interval = setInterval(loadRequests, 5000); // Poll for new requests
        return () => clearInterval(interval);
    }, [doctorId]);

    const handleApprove = async (id: string) => {
        const toastId = toast.loading("Processing approval...");
        await approveAppointmentChange(id);
        toast.success("Request approved", { id: toastId });
        loadRequests();
    };

    const handleDeny = async (id: string) => {
        const toastId = toast.loading("Processing denial...");
        await denyAppointmentChange(id);
        toast.success("Request denied", { id: toastId });
        loadRequests();
    };

    if (loading && requests.length === 0) {
        return <div style={{ padding: '24px', color: '#64748b' }}>Loading requests...</div>;
    }

    if (requests.length === 0) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', background: 'white', borderRadius: '16px', border: '1px dashed #cbd5e1' }}>
                <p>No pending requests.</p>
            </div>
        );
    }

    return (
        <div style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: '#0f172a' }}>Appointment Requests</h2>
            <div style={{ display: 'grid', gap: '16px' }}>
                {requests.map(req => (
                    <div key={req.id} style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ marginBottom: '8px' }}>
                                <span style={{
                                    background: req.pendingChange?.type === 'cancel' ? '#fee2e2' : '#fef3c7',
                                    color: req.pendingChange?.type === 'cancel' ? '#991b1b' : '#92400e',
                                    padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase'
                                }}>
                                    {req.pendingChange?.type} Request
                                </span>
                            </div>
                            <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', color: '#0f172a' }}>
                                {req.patientName || "Unknown Patient"} (ID: {req.patientId})
                            </h3>
                            <p style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>
                                To: {req.doctorName}
                            </p>
                            <p style={{ margin: '0 0 12px', color: '#64748b' }}>
                                Original Schedule: {req.date} at {req.slot}
                            </p>

                            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Reason</p>
                                <p style={{ margin: 0, color: '#334155' }}>"{req.pendingChange?.reason || "No reason provided"}"</p>
                            </div>

                            {req.pendingChange?.type === 'reschedule' && (
                                <p style={{ margin: '8px 0 0', color: '#2563eb', fontWeight: 600 }}>
                                    Requested New Time: {req.pendingChange.newDate} at {req.pendingChange.newSlot}
                                </p>
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => handleApprove(req.id)}
                                style={{ padding: '10px 20px', borderRadius: '8px', background: '#16a34a', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                            >
                                Approve
                            </button>
                            <button
                                onClick={() => handleDeny(req.id)}
                                style={{ padding: '10px 20px', borderRadius: '8px', background: '#ef4444', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                            >
                                Deny
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
