import { PatientProfile } from "../services";

interface Props {
    profile: PatientProfile;
}

export default function PatientIDCard({ profile }: Props) {
    return (
        <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            borderRadius: '20px',
            padding: '24px',
            color: 'white',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            position: 'relative',
            overflow: 'hidden',
            maxWidth: '400px',
            width: '100%'
        }}>
            {/* Background Decor */}
            <div style={{
                position: 'absolute',
                top: '-50px',
                right: '-50px',
                width: '150px',
                height: '150px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                filter: 'blur(40px)'
            }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Medicare</h3>
                    <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8, fontWeight: 500 }}>Patient Identity Card</p>
                </div>
                <img
                    src={hospital}
                    alt="Logo"
                    style={{ width: '40px', height: '40px', opacity: 0.9, filter: 'brightness(0) invert(1)' }}
                />
            </div>

            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '3px solid rgba(255, 255, 255, 0.2)',
                    flexShrink: 0
                }}>
                    <img
                        src={profile.imageUrl}
                        alt={profile.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                </div>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>{profile.name}</h2>
                    <p style={{ margin: '4px 0 0', fontSize: '0.875rem', opacity: 0.8 }}>ID: <span style={{ fontFamily: 'monospace', letterSpacing: '1px' }}>{profile.id}</span></p>
                </div>
            </div>

            <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                    <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Blood Group</p>
                    <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{profile.bloodGroup}</p>
                </div>
                <div>
                    <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date of Birth</p>
                    <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{new Date(profile.dob).toLocaleDateString()}</p>
                </div>
                <div>
                    <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone</p>
                    <p style={{ margin: '4px 0 0', fontWeight: 600, fontSize: '0.9rem' }}>{profile.phone}</p>
                </div>
            </div>

            <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.6 }}>Issued on</p>
                    <p style={{ margin: '2px 0 0', fontSize: '0.875rem' }}>{new Date().toLocaleDateString()}</p>
                </div>
                {profile.qrCodeUrl && (
                    <div style={{ background: 'white', padding: '4px', borderRadius: '8px' }}>
                        <img src={profile.qrCodeUrl} alt="QR" style={{ width: '60px', height: '60px', display: 'block' }} />
                    </div>
                )}
            </div>
        </div>
    );
}

// Importing hospital logo locally to avoid missing asset
const hospital = new URL("../assets/hospital.svg", import.meta.url).href;
