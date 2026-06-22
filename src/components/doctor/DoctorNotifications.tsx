import { useEffect, useState } from "react";
import { getDoctorNotifications, markNotificationRead, Notification } from "../../services";
import toast from 'react-hot-toast';

interface Props {
    doctorId: string;
}

export default function DoctorNotifications({ doctorId }: Props) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        loadNotifications();
        // Poll for notifications every 3 seconds to simulate real-time
        const interval = setInterval(loadNotifications, 3000);
        return () => clearInterval(interval);
    }, [doctorId]);

    const loadNotifications = async () => {
        const data = await getDoctorNotifications(doctorId);
        setNotifications(data);

        // Show toast for unread high priority items if needed
        const unread = data.filter(n => !n.read);
        if (unread.length > 0) {
            // toast.custom(...) or just let them see the badge
        }
    };

    const handleToggle = () => setIsOpen(!isOpen);

    const handleRead = async (id: string) => {
        await markNotificationRead(id);
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={handleToggle}
                style={{
                    position: 'relative',
                    padding: '8px',
                    background: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    cursor: 'pointer'
                }}
            >
                🔔
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: '-5px',
                        right: '-5px',
                        background: '#ef4444',
                        color: 'white',
                        fontSize: '0.7rem',
                        padding: '2px 6px',
                        borderRadius: '10px',
                        fontWeight: 'bold'
                    }}>
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    width: '320px',
                    background: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    zIndex: 50,
                    marginTop: '8px',
                    maxHeight: '400px',
                    overflowY: 'auto'
                }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', fontWeight: 600 }}>
                        Notifications
                    </div>
                    {notifications.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                            No notifications
                        </div>
                    ) : (
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {notifications.map(n => (
                                <li key={n.id} style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9', background: n.read ? 'white' : '#f0f9ff' }}>
                                    <p style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#1e293b' }}>{n.message}</p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(n.date).toLocaleDateString()}</span>
                                        {!n.read && (
                                            <button
                                                onClick={() => handleRead(n.id)}
                                                style={{ fontSize: '0.75rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                                            >
                                                Mark read
                                            </button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
