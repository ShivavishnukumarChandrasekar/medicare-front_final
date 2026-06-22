import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAdminStats,
  getDoctors,
  getInventory,
  AdminStats,
  Doctor,
  InventoryItem,
  updateDoctorSlots,
  updateInventoryItem,
  updateDoctorStatus,
  getUsers,
  updateUser,
  getSecurityAlerts,
  getContactRequests,
  User,
  UserRole,
  SecurityAlert,
  ContactRequest
} from "../services";
import toast from "react-hot-toast";

export default function AdminAndAnalytics() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'doctors' | 'pharmacy' | 'shifts' | 'users'>('overview');
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    navigate("/login");
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [s, d, i, u, a, c] = await Promise.all([
        getAdminStats(),
        getDoctors(),
        getInventory(),
        getUsers(),
        getSecurityAlerts(),
        getContactRequests()
      ]);
      setStats(s);
      setDoctors(d);
      setInventory(i);
      setUsers(u);
      setAlerts(a);
      setContactRequests(c);
    } catch (e) {
      toast.error("Failed to load administrative data");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStock = async (item: InventoryItem, newStock: number) => {
    try {
      await updateInventoryItem({ ...item, stock: newStock });
      toast.success(`${item.name} stock updated`);
      fetchData();
    } catch (e) {
      toast.error("Update failed");
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-glow"></div>

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-icon">A</div>
          <span>Medicare Admin</span>
        </div>

        <nav className="admin-nav">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
            <span className="icon">📊</span> Overview
          </button>
          <button className={activeTab === 'doctors' ? 'active' : ''} onClick={() => setActiveTab('doctors')}>
            <span className="icon">👨‍⚕️</span> Specialists
          </button>
          <button className={activeTab === 'pharmacy' ? 'active' : ''} onClick={() => setActiveTab('pharmacy')}>
            <span className="icon">💊</span> Pharmacy
          </button>
          <button className={activeTab === 'shifts' ? 'active' : ''} onClick={() => setActiveTab('shifts')}>
            <span className="icon">⏰</span> Shifts
          </button>
          <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>
            <span className="icon">👤</span> Users
          </button>
        </nav>

        <div className="system-health">
          <div className="health-header">System Health</div>
          <div className="health-bar"><div className="fill" style={{ width: '98%' }}></div></div>
          <span className="health-val">98% Efficient</span>
        </div>

        <button className="admin-logout-btn" onClick={logout}>
          <span className="icon">🚪</span> Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{activeTab.toUpperCase()}</h1>
            <p>System Intelligence & Resource Control</p>
          </div>
          <button className="btn-refresh-admin" onClick={fetchData}>Sync Real-time Data</button>
        </header>

        {loading ? (
          <div className="admin-loader">Initializing Neural Links...</div>
        ) : (
          <div className="admin-content animate-fade-in">
            {activeTab === 'overview' && stats && (
              <Overview stats={stats} alerts={alerts} contactRequests={contactRequests} />
            )}

            {activeTab === 'doctors' && (
              <DoctorManagement doctors={doctors} onUpdate={() => fetchData()} />
            )}

            {activeTab === 'pharmacy' && (
              <PharmacyHub inventory={inventory} onUpdate={handleUpdateStock} />
            )}

            {activeTab === 'shifts' && (
              <ShiftManagement doctors={doctors} onUpdate={() => fetchData()} />
            )}

            {activeTab === 'users' && (
              <UserManagement users={users} onUpdate={() => fetchData()} />
            )}
          </div>
        )}
      </main>

      <style>{`
        .admin-container {
          display: grid;
          grid-template-columns: 280px 1fr;
          min-height: 100vh;
          background: #f8fafc;
          color: #1e293b;
          font-family: 'Inter', sans-serif;
          position: relative;
          overflow: hidden;
        }

        .admin-glow {
          position: absolute;
          top: -10%;
          right: -10%;
          width: 800px;
          height: 800px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(248, 250, 252, 0) 70%);
          pointer-events: none;
        }

        .admin-sidebar {
          background: #ffffff;
          border-right: 1px solid #e2e8f0;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          z-index: 10;
          box-shadow: 10px 0 30px rgba(0, 0, 0, 0.02);
        }

        .admin-brand {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-weight: 800;
          font-size: 1.25rem;
          margin-bottom: 3rem;
          color: #4338ca;
        }

        .brand-icon {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          box-shadow: 0 8px 16px rgba(99, 102, 241, 0.2);
        }

        .admin-nav {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .admin-nav button {
          background: transparent;
          border: none;
          color: #64748b;
          padding: 1rem;
          border-radius: 12px;
          text-align: left;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .admin-nav button:hover {
          background: #f1f5f9;
          color: #1e293b;
        }

        .admin-nav button.active {
          background: #6366f1;
          color: white;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
        }

        .system-health {
          margin-top: auto;
          background: #f8fafc;
          padding: 1.25rem;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
        }

        .health-header { font-size: 0.75rem; font-weight: 700; color: #94a3b8; margin-bottom: 0.75rem; text-transform: uppercase; }
        .health-bar { height: 6px; background: #e2e8f0; border-radius: 3px; overflow: hidden; margin-bottom: 0.5rem; }
        .health-bar .fill { height: 100%; background: #10b981; }
        .health-val { font-size: 0.8rem; font-weight: 600; color: #64748b; }

        .admin-logout-btn {
          margin-top: 2rem;
          background: #fee2e2;
          border: none;
          color: #ef4444;
          padding: 1rem;
          border-radius: 12px;
          text-align: left;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          width: 100%;
        }

        .admin-logout-btn:hover {
          background: #fecaca;
          transform: translateY(-2px);
        }

        .admin-main {
          padding: 3rem;
          overflow-y: auto;
          position: relative;
          z-index: 1;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 3rem;
        }

        .admin-header h1 { font-size: 2.5rem; font-weight: 900; margin: 0; letter-spacing: -2px; color: #0f172a; }
        .admin-header p { color: #64748b; margin: 0.25rem 0 0; }

        .btn-refresh-admin {
          background: white;
          color: #1e293b;
          border: 1px solid #e2e8f0;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .btn-refresh-admin:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.1); }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }

        .admin-stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          transition: transform 0.3s, box-shadow 0.3s;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .admin-stat-card:hover { transform: translateY(-5px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); }
        .stat-label { font-size: 0.85rem; color: #64748b; font-weight: 600; }
        .stat-value { font-size: 2rem; font-weight: 800; display: block; margin: 0.5rem 0; color: #0f172a; }
        .stat-trend { font-size: 0.75rem; font-weight: 700; padding: 0.25rem 0.6rem; border-radius: 20px; }
        .trend-up { background: #ecfdf5; color: #10b981; }

        /* Charts Section */
        .charts-container {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
        }

        .chart-box {
          background: white;
          padding: 2rem;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          min-height: 350px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .visualizer {
          height: 200px;
          display: flex;
          align-items: flex-end;
          gap: 12px;
          margin-top: 2rem;
        }

        .bar {
          flex: 1;
          background: linear-gradient(180deg, #6366f1 0%, rgba(99, 102, 241, 0.1) 100%);
          border-radius: 8px 8px 0 0;
          position: relative;
          transition: height 1s ease;
        }

        .bar:hover { filter: brightness(1.1); }
        .bar-val {
          position: absolute;
          top: -25px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.65rem;
          font-weight: 800;
          color: #4338ca;
          opacity: 0;
          transition: opacity 0.2s;
        }
        .bar:hover .bar-val { opacity: 1; }

        .quick-stats-row {
          display: flex;
          gap: 2rem;
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid #f1f5f9;
        }

        .mini-stat {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: #64748b;
          font-weight: 600;
        }

        .mini-stat .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        /* Activity Feed */
        .activity-feed {
          margin-top: 2rem;
          background: #f8fafc;
          border-radius: 16px;
          padding: 1.25rem;
          border: 1px solid #e2e8f0;
        }

        .activity-feed header {
          font-size: 0.7rem;
          font-weight: 800;
          color: #94a3b8;
          text-transform: uppercase;
          margin-bottom: 1rem;
          letter-spacing: 0.05em;
        }

        .feed-item {
          padding: 0.75rem 0;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          gap: 1rem;
        }

        .feed-item:last-child { border: none; }
        .feed-item .time { font-size: 0.65rem; color: #94a3b8; font-weight: 700; white-space: nowrap; }
        .feed-item p { margin: 0; font-size: 0.8rem; color: #475569; }
        .feed-item.urgent p { color: #ef4444; font-weight: 600; }

        /* Tables & Lists */
        .table-card {
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .admin-table {
          width: 100%;
          border-collapse: collapse;
        }

        .admin-table th {
          text-align: left;
          padding: 1.25rem 2rem;
          background: #f8fafc;
          font-size: 0.75rem;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-bottom: 1px solid #e2e8f0;
        }

        .admin-table td {
          padding: 1.25rem 2rem;
          border-bottom: 1px solid #f1f5f9;
          color: #334155;
        }

        .badge-admin {
          padding: 0.4rem 0.8rem;
          border-radius: 8px;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .badge-low { background: #fef2f2; color: #ef4444; }
        .badge-ok { background: #ecfdf5; color: #10b981; }

        .admin-loader {
          height: 400px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          color: #6366f1;
        }

        .animate-fade-in {
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .btn-edit-admin {
          background: #f1f5f9;
          color: #4338ca;
          border: 1px solid #e2e8f0;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-edit-admin:hover {
          background: #6366f1;
          color: white;
          border-color: #6366f1;
        }

        /* Modal Styles */
        .admin-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .admin-modal {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 24px;
          padding: 2.5rem;
          width: 500px;
          max-width: 90%;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .admin-modal h2 { margin: 0 0 0.5rem; font-size: 1.5rem; color: #0f172a; }
        .admin-modal p { color: #64748b; margin-bottom: 2rem; }

        .form-group { margin-bottom: 1.5rem; }
        .form-group label { display: block; font-size: 0.75rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 0.5rem; }
        .form-group input, .form-group textarea {
          width: 100%;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 0.75rem 1rem;
          color: #0f172a;
          font-family: inherit;
        }
        .form-group textarea { height: 100px; resize: none; }
        .hint { font-size: 0.7rem; color: #94a3b8; display: block; margin-top: 0.5rem; }

        .modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2.5rem; }
        .btn-cancel { background: transparent; border: none; color: #64748b; font-weight: 600; cursor: pointer; }
        .btn-save { background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%); color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 12px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3); }
        .btn-save:hover { background: #4f46e5; transform: translateY(-1px); }

        .table-header-admin {
          padding: 1.5rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        .table-header-admin h3 { margin: 0; font-size: 1.1rem; letter-spacing: -0.5px; color: #0f172a; }

        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }

        .status-chip {
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border: 1px solid transparent;
          cursor: pointer;
          transition: all 0.2s;
        }
        .status-chip.online { background: #ecfdf5; color: #10b981; border-color: #d1fae5; }
        .status-chip.offline { background: #fef2f2; color: #ef4444; border-color: #fee2e2; }
        .status-chip .dot { width: 6px; height: 6px; border-radius: 50%; }
        .status-chip.online .dot { background: #10b981; box-shadow: 0 0 6px #10b981; }
         .status-chip.offline .dot { background: #ef4444; }
        .status-chip:hover { transform: scale(1.05); }

        .shift-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 1.5rem;
        }
        .shift-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 1.5rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .shift-card-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #f1f5f9;
        }
        .slot-tag-cloud {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .slot-tag {
          background: #f1f5f9;
          color: #475569;
          padding: 0.25rem 0.75rem;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}

function UserManagement({ users, onUpdate }: { users: User[], onUpdate: () => void }) {
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);

  // Available Permissions per Role (Simulated)
  const PERMISSIONS_LIST = [
    "prescribe", "view_history", "billing", "registration",
    "inventory_manage", "all", "view_records", "edit_profile"
  ];

  const [statusConfirm, setStatusConfirm] = useState<{ user: User, target: 'active' | 'deactivated' } | null>(null);

  const handleToggleStatus = async () => {
    if (!statusConfirm) return;
    try {
      await updateUser(statusConfirm.user.userId, { status: statusConfirm.target });
      toast.success(`User ${statusConfirm.user.name} is now ${statusConfirm.target}`);
      setStatusConfirm(null);
      onUpdate();
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;
    setSaving(true);
    try {
      await updateUser(editingUser.userId, {
        role: editingUser.role,
        permissions: editingUser.permissions,
        status: editingUser.status
      });
      toast.success("User credentials synchronized");
      setEditingUser(null);
      onUpdate();
    } catch (e) {
      toast.error("Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const togglePermission = (perm: string) => {
    if (!editingUser) return;
    const current = editingUser.permissions || [];
    const updated = current.includes(perm)
      ? current.filter(p => p !== perm)
      : [...current, perm];
    setEditingUser({ ...editingUser, permissions: updated });
  };

  return (
    <div className="table-card">
      <ConfirmationModal
        isOpen={!!statusConfirm}
        onClose={() => setStatusConfirm(null)}
        onConfirm={handleToggleStatus}
        title={statusConfirm?.target === 'deactivated' ? "Deactivate User Access" : "Reactivate User Access"}
        message={`Are you sure you want to ${statusConfirm?.target === 'deactivated' ? 'deactivate' : 'reactivate'} ${statusConfirm?.user.name}? This will affect their portal access.`}
        confirmText={statusConfirm?.target === 'deactivated' ? "Deactivate Now" : "Reactivate Now"}
        confirmColor={statusConfirm?.target === 'deactivated' ? "#ef4444" : "#10b981"}
      />
      {editingUser && (
        <div className="admin-modal-overlay">
          <div className="admin-modal animate-fade-in" style={{ width: '600px' }}>
            <h2>User Authority Control</h2>
            <p>Managing access for {editingUser.name}</p>

            <div className="form-grid-2">
              <div className="form-group">
                <label>System Role</label>
                <select
                  className="gateway-input"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserRole })}
                >
                  <option value="admin">Administrator</option>
                  <option value="doctor">Medical Specialist</option>
                  <option value="reception">Reception Executive</option>
                  <option value="patient">Standard Patient</option>
                </select>
              </div>

              <div className="form-group">
                <label>Access Status</label>
                <select
                  className="gateway-input"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as any })}
                >
                  <option value="active">Active Access</option>
                  <option value="suspended">Suspended Access</option>
                  <option value="deactivated">Deactivated Access</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>Node Permissions</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                {PERMISSIONS_LIST.map(perm => (
                  <label key={perm} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editingUser.permissions?.includes(perm)}
                      onChange={() => togglePermission(perm)}
                    />
                    {perm.replace('_', ' ').toUpperCase()}
                  </label>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setEditingUser(null)}>Abort</button>
              <button className="btn-save" onClick={handleSaveUser} disabled={saving}>
                {saving ? "Syncing..." : "Apply Transformations"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="table-header-admin">
        <h3>User Registry & Access Matrix</h3>
      </div>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Identity</th>
            <th>Role</th>
            <th>Access Nodes (Perms)</th>
            <th>Status</th>
            <th>Operations</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.userId}>
              <td>
                <div style={{ fontWeight: 700 }}>{user.name}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{user.email}</div>
              </td>
              <td>
                <span style={{
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  background: user.role === 'admin' ? '#e0e7ff' : user.role === 'doctor' ? '#fdf2f8' : '#f0f9ff',
                  color: user.role === 'admin' ? '#4338ca' : user.role === 'doctor' ? '#be185d' : '#0369a1'
                }}>
                  {user.role.toUpperCase()}
                </span>
              </td>
              <td style={{ maxWidth: '300px' }}>
                <div className="slot-tag-cloud">
                  {user.permissions?.map(p => (
                    <span key={p} className="slot-tag" style={{ fontSize: '0.7rem' }}>{p}</span>
                  ))}
                </div>
              </td>
              <td>
                <span
                  className={`status-chip ${user.status === 'active' ? 'online' : 'offline'}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setStatusConfirm({
                    user,
                    target: user.status === 'active' ? 'deactivated' : 'active'
                  })}
                  title={`Click to ${user.status === 'active' ? 'deactivate' : 'activate'}`}
                >
                  <span className="dot"></span>
                  {(user.status || 'ACTIVE').toUpperCase()}
                </span>
              </td>
              <td>
                <button className="btn-edit-admin" onClick={() => setEditingUser({ ...user })}>Configure</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Overview({ stats, alerts, contactRequests }: { stats: AdminStats, alerts: SecurityAlert[], contactRequests: ContactRequest[] }) {
  const maxVal = Math.max(...stats.revenueTimeline.map(t => t.amount), 1);

  return (
    <>
      <div className="stats-grid">
        <div className="admin-stat-card">
          <span className="stat-label">Collective Revenue</span>
          <span className="stat-value">₹{(stats.totalRevenue / 1000).toFixed(1)}k</span>
          <span className="stat-trend trend-up">↑ {stats.revenueGrowth}%</span>
        </div>
        <div className="admin-stat-card">
          <span className="stat-label">Unique Patients</span>
          <span className="stat-value">{stats.totalPatients}</span>
          <span className="stat-trend trend-up">↑ {stats.patientGrowth}%</span>
        </div>
        <div className="admin-stat-card">
          <span className="stat-label">Active Specialists</span>
          <span className="stat-value">{stats.activeDoctors}</span>
          <span className="stat-trend" style={{ color: '#94a3b8' }}>Capacity: 92%</span>
        </div>
        <div className="admin-stat-card">
          <span className="stat-label">Pharmacy Alerts</span>
          <span className="stat-value" style={{ color: stats.pharmacyAlerts > 0 ? '#ef4444' : 'inherit' }}>
            {stats.pharmacyAlerts}
          </span>
          <span className="stat-trend" style={{ color: '#94a3b8' }}>Critical Items</span>
        </div>
      </div>

      <div className="charts-container">
        <div className="chart-box">
          <h3 style={{ margin: 0 }}>Financial Velocity</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Revenue cycle tracking across current billing dates</p>
          <div className="visualizer">
            {stats.revenueTimeline.map((t, idx) => (
              <div
                key={idx}
                className="bar"
                style={{ height: `${(t.amount / maxVal) * 100}%` }}
                title={`₹${t.amount} on ${t.date}`}
              >
                <span className="bar-val">₹{t.amount}</span>
              </div>
            ))}
            {stats.revenueTimeline.length === 0 && (
              <div style={{ color: '#334155', width: '100%', textAlign: 'center' }}>No financial records for this cycle</div>
            )}
          </div>

          <div className="quick-stats-row">
            <div className="mini-stat">
              <span className="dot" style={{ background: '#818cf8' }}></span>
              <span>Avg Daily: ₹{(stats.totalRevenue / (stats.revenueTimeline.length || 1)).toFixed(0)}</span>
            </div>
            <div className="mini-stat">
              <span className="dot" style={{ background: '#10b981' }}></span>
              <span>Peak: ₹{maxVal}</span>
            </div>
          </div>
        </div>

        <div className="chart-box">
          <h3 style={{ margin: 0 }}>Operational Intelligence</h3>
          <div style={{ marginTop: '2rem' }}>
            <PulseMetric label="Emergency Ops" val="2" color="#ef4444" />
            <PulseMetric label="OPD Load" val="High" color="#f59e0b" />
            <PulseMetric label="Lab Turnaround" val="4.2h" color="#10b981" />
            <PulseMetric label="Pharmacy Traffic" val="Moderate" color="#6366f1" />
          </div>

          <div className="activity-feed">
            <header>Recent Intelligence & Security</header>

            {alerts.length > 0 && alerts.map(alert => (
              <div key={alert.id} className="feed-item urgent">
                <span className="time">{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <p>⚠️ SECURITY: {alert.message}</p>
              </div>
            ))}

            {contactRequests.filter(r => r.status === "pending").length > 0 && (
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Contact Requests</div>
                {contactRequests.filter(r => r.status === "pending").slice(0, 3).map(request => (
                  <div key={request.id} className="feed-item" style={{ background: '#fef3c7', borderRadius: '8px', padding: '0.75rem', marginBottom: '0.5rem' }}>
                    <span className="time">{new Date(request.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <p style={{ margin: 0, fontWeight: 600 }}>📧 {request.name} ({request.email})</p>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#64748b' }}>{request.message.substring(0, 60)}{request.message.length > 60 ? '...' : ''}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="feed-item">
              <span className="time">2m ago</span>
              <p>Invoice INV-9821 processed via UPI</p>
            </div>
            <div className="feed-item">
              <span className="time">14m ago</span>
              <p>Dr. Sarah updated slot availability</p>
            </div>
            <div className="feed-item urgent">
              <span className="time">1h ago</span>
              <p>Pharmacy item "Insulin Pen" reached critical level</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function PulseMetric({ label, val, color }: { label: string, val: string, color: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
      <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: 600 }}>{label}</span>
      <span style={{ background: color, color: 'white', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 800 }}>{val}</span>
    </div>
  );
}

function DoctorManagement({ doctors, onUpdate }: { doctors: Doctor[], onUpdate: () => void }) {
  const [editingDoc, setEditingDoc] = useState<Doctor | null>(null);
  const [newSlots, setNewSlots] = useState("");
  const [confirmingStatus, setConfirmingStatus] = useState<{ doc: Doctor, target: 'online' | 'offline' } | null>(null);

  const handleSave = async () => {
    if (!editingDoc) return;
    try {
      const slotsArray = newSlots.split(",").map(s => s.trim()).filter(Boolean);
      await updateDoctorSlots(editingDoc.id, slotsArray);
      // specialty update handled via doc reference directly for this mock
      toast.success(`Profile for ${editingDoc.name} updated successfully`);
      setEditingDoc(null);
      onUpdate();
    } catch (e) {
      toast.error("Failed to update profile");
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmingStatus) return;
    try {
      await updateDoctorStatus(confirmingStatus.doc.id, confirmingStatus.target);
      toast.success(`${confirmingStatus.doc.name} is now ${confirmingStatus.target}`);
      setConfirmingStatus(null);
      onUpdate();
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="table-card">
      <ConfirmationModal
        isOpen={!!confirmingStatus}
        onClose={() => setConfirmingStatus(null)}
        onConfirm={handleToggleStatus}
        title={`Change Doctor Status`}
        message={`Are you sure you want to bring ${confirmingStatus?.doc.name} ${confirmingStatus?.target}? This will affect patient bookings.`}
        confirmText={confirmingStatus?.target === 'online' ? "Bring Online" : "Go Offline"}
        confirmColor={confirmingStatus?.target === 'online' ? "#10b981" : "#ef4444"}
      />

      {editingDoc && (
        <div className="admin-modal-overlay">
          <div className="admin-modal animate-fade-in">
            <h2>Refine Specialist Profile</h2>
            <p>Adjusting parameters for {editingDoc.name}</p>

            <div className="form-group">
              <label>Specialty Allocation</label>
              <input
                type="text"
                defaultValue={editingDoc.specialty}
                onChange={(e) => editingDoc.specialty = e.target.value}
              />
            </div>

            <div className="form-group">
              <label>Time Slot Registry (comma separated)</label>
              <textarea
                value={newSlots}
                onChange={(e) => setNewSlots(e.target.value)}
                placeholder="09:00 AM, 11:00 AM, 02:00 PM"
              />
              <span className="hint">Example: 08:00 AM, 10:00 AM, 01:00 PM</span>
            </div>

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setEditingDoc(null)}>Discard Changes</button>
              <button className="btn-save" onClick={handleSave}>Apply Profile Sync</button>
            </div>
          </div>
        </div>
      )}

      <table className="admin-table">
        <thead>
          <tr>
            <th>Specialist</th>
            <th>Primary Specialty</th>
            <th>Availability Core</th>
            <th>Status</th>
            <th>Operations</th>
          </tr>
        </thead>
        <tbody>
          {doctors.map(doc => (
            <tr key={doc.id}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img src={doc.imageUrl} style={{ width: 40, height: 40, borderRadius: 10 }} alt="" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{doc.name}</div>
                    <div style={{ color: '#f59e0b', fontSize: '0.75rem' }}>⭐ {doc.rating} Rating</div>
                  </div>
                </div>
              </td>
              <td>{doc.specialty}</td>
              <td style={{ fontSize: '0.9rem', color: '#64748b' }}>{doc.availableSlots.join(", ")}</td>
              <td>
                <button
                  className={`status-chip ${doc.status}`}
                  onClick={() => setConfirmingStatus({ doc, target: doc.status === 'online' ? 'offline' : 'online' })}
                >
                  <span className="dot"></span>
                  {doc.status?.toUpperCase() || 'OFFLINE'}
                </button>
              </td>
              <td>
                <button
                  className="btn-edit-admin"
                  onClick={() => {
                    setEditingDoc(doc);
                    setNewSlots(doc.availableSlots.join(", "));
                  }}
                >Manage Profile</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ShiftManagement({ doctors, onUpdate }: { doctors: Doctor[], onUpdate: () => void }) {
  const [editingDoc, setEditingDoc] = useState<Doctor | null>(null);
  const [tempSlots, setTempSlots] = useState("");

  const handleApplyShift = async () => {
    if (!editingDoc) return;
    try {
      const slotsArray = tempSlots.split(",").map(s => s.trim()).filter(Boolean);
      await updateDoctorSlots(editingDoc.id, slotsArray);
      toast.success(`Shifts synchronized for ${editingDoc.name}`);
      setEditingDoc(null);
      onUpdate();
    } catch (e) {
      toast.error("Shift sync failed");
    }
  };

  return (
    <div className="shift-container">
      {editingDoc && (
        <div className="admin-modal-overlay">
          <div className="admin-modal animate-fade-in">
            <h2>Shift Configuration</h2>
            <p>Define active consultation windows for {editingDoc.name}</p>
            <div className="form-group">
              <label>Duty Hours (Comma Separated)</label>
              <textarea
                value={tempSlots}
                onChange={(e) => setTempSlots(e.target.value)}
                placeholder="08:00 AM, 10:00 AM, 01:00 PM..."
              />
              <span className="hint">Standard tokens: AM, PM. Format: HH:MM AM/PM</span>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setEditingDoc(null)}>Discard</button>
              <button className="btn-save" onClick={handleApplyShift}>Save Duty Cycle</button>
            </div>
          </div>
        </div>
      )}

      <div className="shift-grid">
        {doctors.map(doc => (
          <div key={doc.id} className="shift-card">
            <div className="shift-card-header">
              <img src={doc.imageUrl} style={{ width: 48, height: 48, borderRadius: 12 }} alt="" />
              <div>
                <div style={{ fontWeight: 800, color: '#0f172a' }}>{doc.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.8rem', color: '#6366f1', fontWeight: 600 }}>{doc.specialty}</div>
                  <span style={{
                    fontSize: '0.65rem',
                    padding: '0.1rem 0.4rem',
                    borderRadius: '4px',
                    background: doc.status === 'online' ? '#ecfdf5' : '#fef2f2',
                    color: doc.status === 'online' ? '#10b981' : '#ef4444',
                    fontWeight: 700,
                    border: `1px solid ${doc.status === 'online' ? '#d1fae5' : '#fee2e2'}`
                  }}>
                    {doc.status?.toUpperCase()}
                  </span>
                </div>
              </div>
              <button
                className="btn-edit-admin"
                style={{ marginLeft: 'auto', borderRadius: '12px' }}
                onClick={() => {
                  setEditingDoc(doc);
                  setTempSlots(doc.availableSlots.join(", "));
                }}
              >
                🖊 Edit Shift
              </button>
            </div>

            <div style={{ marginBottom: '0.75rem', fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
              Active Consultation Windows
            </div>
            <div className="slot-tag-cloud">
              {doc.availableSlots.length > 0 ? (
                doc.availableSlots.map(slot => (
                  <span key={slot} className="slot-tag">{slot}</span>
                ))
              ) : (
                <span style={{ color: '#ef4444', fontSize: '0.9rem' }}>No slots registered</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  confirmColor = "#6366f1"
}: {
  isOpen: boolean,
  onClose: () => void,
  onConfirm: () => void,
  title: string,
  message: string,
  confirmText?: string,
  confirmColor?: string
}) {
  if (!isOpen) return null;
  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal animate-fade-in" style={{ width: '400px' }}>
        <h2 style={{ fontSize: '1.25rem' }}>{title}</h2>
        <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>{message}</p>
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="btn-save"
            onClick={onConfirm}
            style={{ background: confirmColor }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

function PharmacyHub({ inventory, onUpdate }: { inventory: InventoryItem[], onUpdate: (item: InventoryItem, stock: number) => void }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: "",
    category: "General",
    stock: 0,
    minStock: 10,
    unit: "Tablets",
    price: 0
  });

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.price) {
      toast.error("Please provide name and price");
      return;
    }
    try {
      await updateInventoryItem({
        ...newItem as InventoryItem,
        id: "inv-" + Date.now()
      });
      toast.success(`${newItem.name} added to vault`);
      setShowAddModal(false);
      onUpdate(inventory[0], inventory[0].stock);
    } catch (e) {
      toast.error("Failed to add resource");
    }
  };

  const handleUpdatePrice = async () => {
    if (!editingItem) return;
    try {
      await updateInventoryItem(editingItem);
      toast.success(`Financial details for ${editingItem.name} updated`);
      setEditingItem(null);
      onUpdate(inventory[0], inventory[0].stock);
    } catch (e) {
      toast.error("Price update failed");
    }
  };

  return (
    <div className="table-card">
      <div className="table-header-admin">
        <h3>Pharmaceutical Reserve</h3>
        <button className="btn-save" onClick={() => setShowAddModal(true)}>+ Add New Resource</button>
      </div>

      {editingItem && (
        <div className="admin-modal-overlay">
          <div className="admin-modal animate-fade-in">
            <h2>Financial Calibration</h2>
            <p>Adjusting pricing for {editingItem.name}</p>
            <div className="form-group">
              <label>Unit Cost (₹)</label>
              <input
                type="number"
                value={editingItem.price}
                onChange={(e) => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
              />
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setEditingItem(null)}>Discard</button>
              <button className="btn-save" onClick={handleUpdatePrice}>Apply Calibration</button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal animate-fade-in">
            <h2>Add New Resource</h2>
            <p>Registering a new pharmaceutical item in the hospital inventory.</p>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Resource Name</label>
                <input type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Classification</label>
                <input type="text" value={newItem.category} onChange={e => setNewItem({ ...newItem, category: e.target.value })} />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label>Initial Stock</label>
                <input type="number" value={newItem.stock} onChange={e => setNewItem({ ...newItem, stock: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Min Level</label>
                <input type="number" value={newItem.minStock} onChange={e => setNewItem({ ...newItem, minStock: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label>Unit Cost (₹)</label>
                <input type="number" value={newItem.price} onChange={e => setNewItem({ ...newItem, price: Number(e.target.value) })} />
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Discard</button>
              <button className="btn-save" onClick={handleAddItem}>Register Resource</button>
            </div>
          </div>
        </div>
      )}

      <table className="admin-table">
        <thead>
          <tr>
            <th>Pharmaceutical Item</th>
            <th>Classification</th>
            <th>Reserve Stock</th>
            <th>Unit Cost</th>
            <th>Control</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map(item => (
            <tr key={item.id}>
              <td style={{ fontWeight: 700 }}>{item.name}</td>
              <td>{item.category}</td>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className={`badge-admin ${item.stock <= item.minStock ? 'badge-low' : 'badge-ok'}`}>
                    {item.stock} {item.unit}
                  </span>
                  {item.stock <= item.minStock && <span style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 800 }}>CRITICAL</span>}
                </div>
              </td>
              <td>
                <button
                  className="btn-edit-admin"
                  style={{ background: 'transparent', padding: '0.25rem 0.5rem' }}
                  onClick={() => setEditingItem(item)}
                >
                  ₹{item.price} ✎
                </button>
              </td>
              <td>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => onUpdate(item, item.stock + 50)}
                    className="btn-refresh-admin"
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                  >Restock</button>
                  <button
                    onClick={() => onUpdate(item, Math.max(0, item.stock - 10))}
                    style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', borderRadius: 8, padding: '0.4rem 0.8rem', fontSize: '0.75rem', cursor: 'pointer' }}
                  >Dispense</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
