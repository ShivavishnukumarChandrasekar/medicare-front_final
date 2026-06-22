import { useState, useEffect } from "react";
import {
  Appointment,
  registerWalkInPatient,
  getQueuedPatients,
  getInvoiceData,
  saveInvoice,
  getReceptionStats,
  getDoctors,
  Invoice,
  PaymentMethod,
  Doctor
} from "../services";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function ReceptionBillingUI() {
  // Registration State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    gender: "Male",
    age: "",
    bp: "",
    pulse: "",
    temp: ""
  });

  const [registering, setRegistering] = useState(false);
  const [queue, setQueue] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [stats, setStats] = useState({ patientsToday: 0, waiting: 0, collections: 0 });

  // Billing State
  const [selectedApp, setSelectedApp] = useState<Appointment | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [generatingInvoice, setGeneratingInvoice] = useState(false);
  const [paymentMode, setPaymentMode] = useState<PaymentMethod>("Cash");
  const [hasInsurance, setHasInsurance] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    navigate("/login");
  };

  useEffect(() => {
    fetchData();
    // Load Razorpay Script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const fetchData = async () => {
    setLoadingQueue(true);
    try {
      const [queueData, statsData, doctorsData] = await Promise.all([
        getQueuedPatients(),
        getReceptionStats(),
        getDoctors()
      ]);
      setQueue(queueData);
      setStats(statsData);
      setDoctors(doctorsData);
    } catch (e) {
      toast.error("Failed to fetch data");
    } finally {
      setLoadingQueue(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast.error("Name and Phone are required");
      return;
    }

    setRegistering(true);
    try {
      const { patientId, token } = await registerWalkInPatient({
        name: formData.name,
        phone: formData.phone,
        gender: formData.gender,
        age: formData.age,
        vitals: {
          bp: formData.bp,
          pulse: formData.pulse,
          temp: formData.temp
        }
      });
      toast.success(`Registered! ID: ${patientId}, Token: ${token}`, {
        duration: 5000,
        style: { background: '#1e293b', color: '#fff', borderRadius: '12px' }
      });
      setFormData({ name: "", phone: "", gender: "Male", age: "", bp: "", pulse: "", temp: "" });
      fetchData();
    } catch (e) {
      toast.error("Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  const handleSelectedForBilling = async (app: Appointment) => {
    if (app.status !== 'completed') {
      toast.error("Billing can only be generated for completed consultations");
      return;
    }
    setSelectedApp(app);
    setGeneratingInvoice(true);
    try {
      const invoice = await getInvoiceData(app.id);
      setPreviewInvoice(invoice);
    } catch (e) {
      toast.error("Failed to generate invoice preview");
    } finally {
      setGeneratingInvoice(false);
    }
  };

  const handleRazorpayPayment = () => {
    if (!previewInvoice) return;

    const amount = hasInsurance ? previewInvoice.total * 0.2 : previewInvoice.total;

    const options = {
      key: "rzp_test_placeholder", // Replace with your actual Key ID
      amount: Math.round(amount * 100), // convert to paise
      currency: "INR",
      name: "Medicare HQ",
      description: "Hospital Consultation & Pharmacy Bill",
      image: "https://cdn-icons-png.flaticon.com/512/883/883356.png",
      handler: async function (response: any) {
        toast.success(`Payment ID: ${response.razorpay_payment_id}`);
        // Proceed with simulated invoice saving
        setIsProcessing(true);
        try {
          await saveInvoice({
            ...previewInvoice,
            paymentMethod: "Card",
            hasInsurance: hasInsurance
          });
          toast.success("Payment verified! Printing receipt...", {
            icon: '🖨️',
            style: { background: '#10b981', color: '#fff', borderRadius: '12px' }
          });
          setTimeout(() => {
            window.print();
            setPreviewInvoice(null);
            setSelectedApp(null);
            fetchData();
          }, 1500);
        } catch (e) {
          toast.error("Failed to finalize payment record");
        } finally {
          setIsProcessing(false);
        }
      },
      prefill: {
        name: selectedApp?.patientName,
        contact: "9999999999",
      },
      notes: {
        address: "Medicare Tech Hospital",
        appointment_id: selectedApp?.id
      },
      theme: {
        color: "#2563eb"
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.on('payment.failed', function (response: any) {
      toast.error(`Payment failed: ${response.error.description}`);
    });
    rzp.open();
  };

  const handlePayAndPrint = async () => {
    if (!previewInvoice) return;

    // Branching logic for payment modes
    if (paymentMode === "Card") {
      handleRazorpayPayment();
      return;
    }

    setIsProcessing(true);
    try {
      await saveInvoice({
        ...previewInvoice,
        paymentMethod: paymentMode,
        hasInsurance: hasInsurance
      });
      toast.success("Payment successful! Printing receipt...", {
        icon: '🖨️',
        style: { background: '#10b981', color: '#fff', borderRadius: '12px' }
      });

      setTimeout(() => {
        window.print();
        setPreviewInvoice(null);
        setSelectedApp(null);
        setIsProcessing(false);
        fetchData();
      }, 500);
    } catch (e) {
      toast.error("Payment failed");
      setIsProcessing(false);
    }
  };

  const callPatient = (token: string, patientName: string) => {
    toast(`Calling ${patientName} (Token: ${token}) to consultation desk...`, {
      icon: '🔔',
      duration: 3000,
      style: { background: '#6366f1', color: 'white', fontWeight: 600, borderRadius: '12px' }
    });
  };

  return (
    <div className="hq-container">
      {/* Dynamic Background */}
      <div className="bg-glow"></div>

      <main className="hq-content">
        <header className="hq-header">
          <div className="brand-stack">
            <div className="badge-live">SYSTEM LIVE</div>
            <h1 className="title-hq">Reception Operations</h1>
            <p className="subtitle-hq">Hospital Control & Management Terminal</p>
          </div>

          <div className="header-actions">
            <div className="system-status-card">
              <div className="status-item">
                <span className="dot pulse-emerald"></span>
                <span className="status-label">API Gateway Online</span>
              </div>
              <div className="status-item">
                <span className="status-time">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
            <button className="btn-refresh" onClick={fetchData}>
              <span className="icon-rotate">↻</span> Sync Data
            </button>
          </div>
        </header>

        {/* Stats Section with Glassmorphism */}
        <section className="stats-grid">
          <StatComponent label="Daily Intake" value={stats.patientsToday} color="indigo" icon="👥" subtext="+12% from yesterday" />
          <StatComponent label="Active Queue" value={stats.waiting} color="amber" icon="⏳" subtext="Average wait: 14m" />
          <StatComponent label="Net Collections" value={`₹${stats.collections}`} color="emerald" icon="💰" subtext="Target: ₹2.5k" />
          <StatComponent label="Resource Load" value="Optimal" color="violet" icon="📊" subtext="3 active doctors" />
        </section>

        <div className="layout-grid">
          {/* Left: Registration & Settlement */}
          <aside className="sidebar-hq">
            <div className="glass-panel">
              <div className="panel-header">
                <span className="panel-icon">⊕</span>
                <h3>Patient Intake</h3>
              </div>
              <form className="intake-form" onSubmit={handleRegister}>
                <InputField label="Full Patient Name" value={formData.name} onChange={(v) => setFormData({ ...formData, name: v })} placeholder="e.g. Arjun Gupta" />
                <div className="row">
                  <InputField label="Mobile" value={formData.phone} onChange={(v) => setFormData({ ...formData, phone: v })} placeholder="+91..." />
                  <div className="input-group">
                    <label>Gender</label>
                    <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })}>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
                <InputField label="Age Identification" value={formData.age} onChange={(v) => setFormData({ ...formData, age: v })} placeholder="Age or DOB" />

                <div className="triage-section">
                  <header>Initial Screening (Triage)</header>
                  <div className="triage-inputs">
                    <TriageInput label="BP" value={formData.bp} onChange={(v) => setFormData({ ...formData, bp: v })} placeholder="120/80" />
                    <TriageInput label="Pulse" value={formData.pulse} onChange={(v) => setFormData({ ...formData, pulse: v })} placeholder="72" />
                    <TriageInput label="Temp" value={formData.temp} onChange={(v) => setFormData({ ...formData, temp: v })} placeholder="98.6" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={registering || doctors.find(d => d.id === "d4")?.status === 'offline'}
                  className="btn-primary-hq"
                  style={{
                    background: doctors.find(d => d.id === "d4")?.status === 'offline' ? '#94a3b8' : ''
                  }}
                >
                  {registering ? 'Allocating Resources...' : (doctors.find(d => d.id === "d4")?.status === 'offline' ? 'Dr. Michael Offline' : 'Execute Admission')}
                </button>
              </form>

              <button className="hq-logout-btn" onClick={logout}>
                <span className="icon">🚪</span> Session End
              </button>
            </div>

            {/* Billing Settlement */}
            {previewInvoice && (
              <div className="glass-panel billing-premium animate-slide-in">
                <div className="panel-header">
                  <span className="panel-icon">💳</span>
                  <h3>Settlement Portal</h3>
                </div>
                <div className="billing-content">
                  <div className="settlement-controls">
                    <div className="input-group">
                      <label>Payment Channel</label>
                      <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value as PaymentMethod)}>
                        <option value="Cash">Cash Payment</option>
                        <option value="UPI">UPI / QR Scan</option>
                        {/*<option value="Card">Electronic Card</option>
                        <option value="Insurance">TPA / Cashless Insurance</option>*/}
                      </select>
                    </div>
                    <label className="toggle-insurance">
                      <input type="checkbox" checked={hasInsurance} onChange={(e) => setHasInsurance(e.target.checked)} />
                      <span>Pre-authorized Insurance</span>
                    </label>
                  </div>

                  <div className="bill-summary">
                    <div className="summary-row">
                      <span>Services Subtotal (OPD)</span>
                      <span>₹{previewInvoice.total}</span>
                    </div>
                    {hasInsurance && (
                      <div className="summary-row insurance">
                        <span>Insurance coverage (80%)</span>
                        <span>-₹{(previewInvoice.total * 0.8).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="summary-total">
                      <span>Amount Payable</span>
                      <span className="total-val">₹{hasInsurance ? (previewInvoice.total * 0.2).toFixed(2) : previewInvoice.total}</span>
                    </div>
                  </div>

                  {paymentMode === "UPI" && (
                    <div className="upi-qr-section animate-slide-in">
                      <div className="qr-container">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`upi://pay?pa=paytm.s1iud9h@pty&pn=Sri+Kandeeswara+Hospital&am=${hasInsurance ? (previewInvoice.total * 0.2).toFixed(2) : previewInvoice.total}&cu=INR`)}`}
                          alt="UPI QR Code"
                        />
                        <div className="qr-overlay">
                          <span>TRUSTED</span>
                        </div>
                      </div>
                      <p className="qr-hint">Scan via GPay, PhonePe or Any UPI App</p>
                    </div>
                  )}

                  <div className="billing-actions">
                    <button onClick={handlePayAndPrint} className="btn-success-hq">
                      {paymentMode === "Card" ? "Open Card Terminal" : "Process Flow"}
                    </button>
                    <button onClick={() => { setPreviewInvoice(null); setSelectedApp(null); }} className="btn-ghost-hq">Abort</button>
                  </div>
                </div>
              </div>
            )}
          </aside>

          {/* Right: Main Queue Management */}
          <section className="main-queue hq-card">
            <header className="queue-header">
              <div className="queue-info">
                <h3>Universal Patient Queue</h3>
                <span className="count-badge">{queue.length} Active</span>
              </div>
            </header>

            <div className="hq-table-container">
              <table className="hq-table">
                <thead>
                  <tr>
                    <th>Identifier</th>
                    <th>Patient Protocol</th>
                    <th>Status Phase</th>
                    <th>Medical Staff</th>
                    <th>Control</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingQueue ? (
                    <tr><td colSpan={5} className="table-loader">Fetching queue state...</td></tr>
                  ) : queue.length === 0 ? (
                    <tr><td colSpan={5} className="table-empty">Security cleared. No pending admissions.</td></tr>
                  ) : (
                    queue.map((app) => (
                      <tr key={app.id} className={`queue-row ${app.status}`}>
                        <td>
                          <div className="token-capsule">{app.token || 'N/A'}</div>
                        </td>
                        <td>
                          <div className="patient-meta">
                            <span className="patient-name">{app.patientName}</span>
                            <span className="patient-id">ID: {app.patientId}</span>
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={app.status} />
                        </td>
                        <td>
                          <div className="staff-meta">
                            <span className="staff-name">{app.doctorName}</span>
                            <span className="staff-role">{app.specialty}</span>
                          </div>
                        </td>
                        <td className="actions-cell">
                          <button onClick={() => callPatient(app.token || 'N/A', app.patientName)} className="btn-call" title="Dispatch Patient">Dispatch</button>
                          {app.status === 'completed' ? (
                            <button onClick={() => handleSelectedForBilling(app)} className="btn-action-billing">Settle Bill</button>
                          ) : (
                            <button disabled className="btn-disabled">Monitoring</button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {/* Printable Bill Area */}
      <div id="printable-bill" className="print-only">
        {selectedApp && previewInvoice && (
          <BillPrintTemplate
            appointment={selectedApp}
            invoice={previewInvoice}
            paymentMethod={paymentMode}
            hasInsurance={hasInsurance}
          />
        )}
      </div>

      {/* Razorpay handles card payments */}

      <style>{`
        :root {
          --hq-bg: #fdfefe;
          --hq-indigo: #6366f1;
          --hq-emerald: #10b981;
          --hq-amber: #f59e0b;
          --hq-violet: #8b5cf6;
          --hq-cyan: #06b6d4;
          --hq-slate-800: #1e293b;
          --hq-slate-600: #475569;
          --hq-slate-400: #94a3b8;
          --glass-bg: rgba(255, 255, 255, 0.7);
          --glass-border: rgba(255, 255, 255, 0.4);
        }

        .hq-logout-btn {
          margin-top: 3rem;
          background: #fee2e2;
          border: none;
          color: #ef4444;
          padding: 1rem;
          border-radius: 1rem;
          text-align: left;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          width: 100%;
        }

        .hq-logout-btn:hover {
          background: #fecaca;
          transform: translateY(-2px);
        }

        .hq-container {
          min-height: 100vh;
          background: var(--hq-bg);
          font-family: 'Inter', -apple-system, sans-serif;
          position: relative;
          overflow-x: hidden;
          padding: 2rem;
        }

        .bg-glow {
          position: fixed;
          top: -20%;
          right: -10%;
          width: 800px;
          height: 800px;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, rgba(255, 255, 255, 0) 70%);
          z-index: 0;
          pointer-events: none;
        }

        .hq-content {
          max-width: 1440px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .hq-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2.5rem;
        }

        .badge-live {
          display: inline-block;
          background: rgba(16, 185, 129, 0.1);
          color: var(--hq-emerald);
          font-size: 0.7rem;
          font-weight: 800;
          padding: 0.25rem 0.75rem;
          border-radius: 2rem;
          margin-bottom: 0.75rem;
          letter-spacing: 0.05em;
        }

        .title-hq {
          font-size: 2.5rem;
          font-weight: 800;
          color: var(--hq-slate-800);
          letter-spacing: -0.03em;
          margin: 0;
        }

        .subtitle-hq {
          color: var(--hq-slate-400);
          font-size: 1.1rem;
          margin: 0.25rem 0 0;
        }

        .header-actions {
          display: flex;
          gap: 1.5rem;
          align-items: center;
        }

        .system-status-card {
          background: var(--glass-bg);
          backdrop-filter: blur(10px);
          padding: 0.75rem 1.25rem;
          border-radius: 1rem;
          border: 1px solid var(--glass-border);
          display: flex;
          gap: 1.5rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .status-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .pulse-emerald {
          background: var(--hq-emerald);
          box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
          animation: pulse-emerald 2s infinite;
        }

        @keyframes pulse-emerald {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }

        .btn-refresh {
          background: var(--hq-slate-800);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .btn-refresh:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .stat-card-hq {
          background: var(--glass-bg);
          backdrop-filter: blur(15px);
          padding: 1.5rem;
          border-radius: 1.5rem;
          border: 1px solid var(--glass-border);
          display: flex;
          align-items: center;
          gap: 1.25rem;
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: 0 4px 20px -5px rgba(0, 0, 0, 0.05);
        }

        .stat-card-hq:hover {
          transform: translateY(-8px);
        }

        .stat-icon-box {
          width: 60px;
          height: 60px;
          border-radius: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.75rem;
        }

        .stat-info .label {
          font-size: 0.85rem;
          color: var(--hq-slate-600);
          font-weight: 600;
          display: block;
        }

        .stat-info .value {
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--hq-slate-800);
          display: block;
        }

        .stat-info .sub {
          font-size: 0.75rem;
          margin-top: 0.25rem;
        }

        .layout-grid {
          display: grid;
          grid-template-columns: 420px 1fr;
          gap: 2rem;
          align-items: start;
        }

        .glass-panel {
          background: var(--glass-bg);
          backdrop-filter: blur(20px);
          padding: 2rem;
          border-radius: 2rem;
          border: 1px solid var(--glass-border);
          box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.08);
          margin-bottom: 2rem;
        }

        .panel-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .panel-icon {
          font-size: 1.5rem;
          color: var(--hq-indigo);
          background: rgba(99, 102, 241, 0.1);
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 0.75rem;
        }

        .panel-header h3 {
          margin: 0;
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--hq-slate-800);
        }

        .intake-form .row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .input-group {
          margin-bottom: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .input-group label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--hq-slate-600);
        }

        .input-group input, .input-group select {
          padding: 0.875rem 1rem;
          border-radius: 1rem;
          border: 1.5px solid #eef2f6;
          background: #fff;
          font-family: inherit;
          font-size: 0.95rem;
          transition: all 0.2s;
        }

        .input-group input:focus {
          outline: none;
          border-color: var(--hq-indigo);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .triage-section {
          background: #f8fafc;
          padding: 1.25rem;
          border-radius: 1.25rem;
          margin-bottom: 1.5rem;
          border: 1.5px solid #edf2f7;
        }

        .triage-section header {
          font-size: 0.75rem;
          font-weight: 800;
          color: var(--hq-slate-400);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 1rem;
        }

        .triage-inputs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.75rem;
        }

        .btn-primary-hq {
          width: 100%;
          padding: 1rem;
          background: var(--hq-indigo);
          color: white;
          border: none;
          border-radius: 1rem;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 10px 15px -3px rgba(99, 102, 241, 0.3);
        }

        .btn-primary-hq:hover {
          transform: scale(1.02);
          background: #4f46e5;
        }

        .main-queue {
          background: white;
          border-radius: 2rem;
          box-shadow: 0 10px 40px -15px rgba(0, 0, 0, 0.05);
          border: 1px solid #f1f5f9;
          overflow: hidden;
        }

        .queue-header {
          padding: 2rem;
          background: #fcfdfe;
          border-bottom: 1px solid #f1f5f9;
        }

        .queue-info h3 {
          margin: 0;
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--hq-slate-800);
        }

        .count-badge {
          background: #eef2f6;
          color: var(--hq-slate-600);
          padding: 0.25rem 0.75rem;
          border-radius: 1rem;
          font-size: 0.8rem;
          font-weight: 700;
          margin-top: 0.5rem;
          display: inline-block;
        }

        .hq-table-container {
          overflow-x: auto;
        }

        .hq-table {
          width: 100%;
          border-collapse: collapse;
        }

        .hq-table th {
          text-align: left;
          padding: 1.25rem 2rem;
          font-size: 0.75rem;
          font-weight: 800;
          color: var(--hq-slate-400);
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-bottom: 1px solid #f1f5f9;
        }

        .hq-table td {
          padding: 1.5rem 2rem;
          vertical-align: middle;
          border-bottom: 1px solid #f8fafc;
        }

        .hq-table tbody tr {
          transition: background 0.2s;
        }

        .hq-table tbody tr:hover {
          background: #f8fafc;
        }

        .hq-table tbody tr:last-child td {
          border-bottom: none;
        }

        .token-capsule {
          background: var(--hq-slate-800);
          color: white;
          width: 54px;
          height: 54px;
          border-radius: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 1.1rem;
          box-shadow: 0 8px 15px -5px rgba(0, 0, 0, 0.2);
        }

        .patient-name {
          display: block;
          font-weight: 700;
          color: var(--hq-slate-800);
          font-size: 1.05rem;
        }

        .patient-id {
          font-size: 0.8rem;
          color: var(--hq-slate-400);
        }

        .staff-name {
          display: block;
          font-weight: 600;
          color: var(--hq-slate-600);
        }

        .staff-role {
          font-size: 0.8rem;
          color: var(--hq-slate-400);
        }

        .badge-hq {
          padding: 0.5rem 1rem;
          border-radius: 0.75rem;
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.02em;
        }

        .badge-upcoming { background: rgba(245, 158, 11, 0.1); color: var(--hq-amber); }
        .badge-completed { background: rgba(16, 185, 129, 0.1); color: var(--hq-emerald); }
        .badge-settled { background: rgba(6, 182, 212, 0.1); color: var(--hq-cyan); }

        .actions-cell {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
        }

        .btn-call {
          background: #fff;
          border: 1.5px solid #edf2f7;
          color: var(--hq-indigo);
          padding: 0.6rem 1rem;
          border-radius: 0.75rem;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-call:hover {
          background: var(--hq-indigo);
          color: #fff;
        }

        .btn-action-billing {
          background: var(--hq-indigo);
          color: #fff;
          border: none;
          padding: 0.6rem 1.25rem;
          border-radius: 0.75rem;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(99, 102, 241, 0.2);
        }

        .btn-disabled {
          background: #f8fafc;
          color: #cbd5e1;
          border: none;
          padding: 0.6rem 1.25rem;
          border-radius: 0.75rem;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: not-allowed;
        }

        .billing-premium {
          border: 2px solid var(--hq-indigo);
          animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .settlement-controls {
          margin-bottom: 1.5rem;
        }

        .toggle-insurance {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-top: 1rem;
          font-size: 0.9rem;
          color: var(--hq-slate-600);
          font-weight: 600;
          cursor: pointer;
        }

        .toggle-insurance input[type="checkbox"] {
          width: 1.25rem;
          height: 1.25rem;
          accent-color: var(--hq-indigo);
        }

        .bill-summary {
          background: #f8fafc;
          padding: 1.5rem;
          border-radius: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          margin-bottom: 0.75rem;
          color: var(--hq-slate-600);
        }

        .summary-row.insurance {
          color: var(--hq-emerald);
          font-weight: 600;
        }

        .summary-total {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid #e2e8f0;
          padding-top: 1rem;
          margin-top: 0.5rem;
          font-weight: 800;
        }

        .total-val {
          font-size: 1.5rem;
          color: var(--hq-indigo);
        }

        .billing-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .btn-success-hq {
          width: 100%;
          padding: 1rem;
          background: var(--hq-emerald);
          color: white;
          border: none;
          border-radius: 1rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 10px 15px -3px rgba(16, 185, 129, 0.2);
          transition: all 0.3s;
        }

        .btn-success-hq:hover {
          transform: scale(1.02);
          background: #059669;
        }

        .btn-ghost-hq {
          width: 100%;
          padding: 0.75rem;
          background: transparent;
          color: var(--hq-slate-400);
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: color 0.2s;
        }

        .btn-ghost-hq:hover {
          color: var(--hq-slate-600);
        }

        .table-loader, .table-empty {
          padding: 40px;
          text-align: center;
          color: var(--hq-slate-400);
          font-style: italic;
        }

        @media print {
          body * { visibility: hidden; }
          #printable-bill, #printable-bill * { visibility: visible; }
          #printable-bill {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0;
            margin: 0;
          }
          .hq-container, .bg-glow, .hq-content { display: block !important; background: white !important; padding: 0 !important; }
        }

        .print-only { display: none; }
        @media print { .print-only { display: block; } }

        /* Professional Bill Styles */
        .bill-container {
          padding: 40px;
          color: #1e293b;
          font-family: 'Inter', sans-serif;
          max-width: 800px;
          margin: 0 auto;
          border: 1px solid #e2e8f0;
        }
        .bill-header {
          display: flex;
          justify-content: space-between;
          border-bottom: 2px solid #6366f1;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .hospital-brand h2 { margin: 0; color: #6366f1; font-size: 1.8rem; }
        .hospital-brand p { margin: 4px 0; color: #64748b; font-size: 0.9rem; }
        .bill-info { text-align: right; }
        .bill-info h3 { margin: 0; color: #1e293b; }
        .grid-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-bottom: 30px;
        }
        .detail-group h4 { 
          margin: 0 0 10px 0; 
          font-size: 0.8rem; 
          text-transform: uppercase; 
          color: #94a3b8; 
          letter-spacing: 0.05em;
        }
        .detail-group p { margin: 4px 0; font-weight: 600; }
        .medical-section {
          background: #f8fafc;
          padding: 20px;
          border-radius: 12px;
          margin-bottom: 30px;
        }
        .medical-section h4 { margin: 0 0 12px 0; color: #475569; font-size: 0.9rem; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
        .medicine-list { margin: 10px 0; padding-left: 20px; }
        .medicine-list li { margin-bottom: 4px; }
        .bill-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .bill-table th { text-align: left; padding: 12px; border-bottom: 2px solid #f1f5f9; color: #64748b; font-size: 0.85rem; }
        .bill-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; }
        .bill-footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #f1f5f9;
        }
        .footer-summary {
          margin-left: auto;
          width: 300px;
        }
        .footer-row { display: flex; justify-content: space-between; padding: 6px 0; }
        .footer-total { font-weight: 800; font-size: 1.25rem; color: #6366f1; border-top: 1px solid #e2e8f0; margin-top: 10px; padding-top: 10px; }
        .seal-area { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; }
        .signature { border-top: 1px solid #cbd5e1; width: 200px; text-align: center; padding-top: 8px; font-size: 0.8rem; color: #64748b; }

        /* Payment Specific Styles */
        .upi-qr-section {
          background: white;
          padding: 1.5rem;
          border-radius: 1.5rem;
          text-align: center;
          border: 1.5px dashed var(--hq-indigo);
          margin-bottom: 1.5rem;
        }
        .qr-container {
          position: relative;
          display: inline-block;
          padding: 8px;
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        .qr-overlay {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.5rem;
          font-weight: 900;
          color: var(--hq-indigo);
          border: 1px solid var(--hq-indigo);
        }
        .qr-hint {
          margin-top: 10px;
          font-size: 0.75rem;
          color: var(--hq-slate-400);
          font-weight: 500;
        }

        /* Gateway Modal */
        .gateway-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
        }
        .gateway-card {
          background: white;
          width: 400px;
          border-radius: 24px;
          padding: 2rem;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .gateway-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }
        .security-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.7rem;
          font-weight: 700;
          color: #10b981;
          background: #ecfdf5;
          padding: 4px 10px;
          border-radius: 20px;
        }
        .card-chip {
          width: 45px;
          height: 35px;
          background: linear-gradient(135deg, #fde68a 0%, #f59e0b 100%);
          border-radius: 6px;
          margin-bottom: 1.5rem;
        }
        .gateway-fields {
          display: grid;
          gap: 1.25rem;
        }
        .gateway-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .gateway-input {
          width: 100%;
          padding: 0.875rem;
          background: #f8fafc;
          border: 1.5px solid #edf2f7;
          border-radius: 12px;
          font-size: 1rem;
          font-family: 'Space Mono', monospace;
        }
        .gateway-input:focus {
          outline: none;
          border-color: var(--hq-indigo);
          background: white;
        }
        .btn-pay-now {
          width: 100%;
          padding: 1rem;
          background: var(--hq-indigo);
          color: white;
          border: none;
          border-radius: 14px;
          font-weight: 700;
          font-size: 1.1rem;
          cursor: pointer;
          margin-top: 2rem;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        .btn-pay-now:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }
        .spinner {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255,255,255,0.3);
          border-top-color: #white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

interface StatProps {
  label: string;
  value: string | number;
  color: 'indigo' | 'amber' | 'emerald' | 'violet';
  icon: string;
  subtext: string;
}

function StatComponent({ label, value, color, icon, subtext }: StatProps) {
  const colorMap = {
    indigo: { bg: 'rgba(99, 102, 241, 0.1)', icon: '#6366f1', text: '#4338ca' },
    amber: { bg: 'rgba(245, 158, 11, 0.1)', icon: '#f59e0b', text: '#92400e' },
    emerald: { bg: 'rgba(16, 185, 129, 0.1)', icon: '#10b981', text: '#065f46' },
    violet: { bg: 'rgba(139, 92, 246, 0.1)', icon: '#8b5cf6', text: '#5b21b6' }
  };
  const theme = colorMap[color];

  return (
    <div className="stat-card-hq">
      <div className="stat-icon-box" style={{ background: theme.bg, color: theme.icon }}>{icon}</div>
      <div className="stat-info">
        <span className="label">{label}</span>
        <span className="value">{value}</span>
        <span className="sub" style={{ color: theme.text }}>{subtext}</span>
      </div>
    </div>
  );
}

interface InputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

function InputField({ label, value, onChange, placeholder }: InputProps) {
  return (
    <div className="input-group">
      <label>{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function TriageInput({ label, value, onChange, placeholder }: InputProps) {
  return (
    <div className="input-group" style={{ marginBottom: 0 }}>
      <label style={{ fontSize: '0.7rem' }}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ padding: '0.6rem', fontSize: '0.85rem' }}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string, class: string }> = {
    upcoming: { label: 'OPD QUEUE', class: 'badge-upcoming' },
    completed: { label: 'FLOW FINALIZED', class: 'badge-completed' },
    settled: { label: 'ACCOUNT SETTLED', class: 'badge-settled' },
    default: { label: 'IN PROGRESS', class: 'badge-upcoming' }
  };
  const current = config[status] || config.default;
  return <span className={`badge-hq ${current.class}`}>{current.label}</span>;
}

function BillPrintTemplate({ appointment, invoice, paymentMethod, hasInsurance }: {
  appointment: Appointment,
  invoice: Invoice,
  paymentMethod: string,
  hasInsurance: boolean
}) {
  const amountPayable = hasInsurance ? (invoice.total * 0.2).toFixed(2) : invoice.total;

  return (
    <div className="bill-container">
      <div className="bill-header">
        <div className="hospital-brand">
          <h2>MEDICARE HQ</h2>
          <p>123 Healthcare Boulevard, Tech City</p>
          <p>Contact: +91 800 123 4567 | support@medicare.com</p>
        </div>
        <div className="bill-info">
          <h3>INVOICE</h3>
          <p># {invoice.id}</p>
          <p>Date: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid-details">
        <div className="detail-group">
          <h4>Patient Details</h4>
          <p>{appointment.patientName}</p>
          <p>ID: {appointment.patientId}</p>
          <p>Token: {appointment.token}</p>
        </div>
        <div className="detail-group">
          <h4>Consultant</h4>
          <p>Dr. {appointment.doctorName}</p>
          <p>{appointment.specialty}</p>
        </div>
      </div>

      <div className="medical-section">
        <h4>Doctor's Notes & Observations</h4>
        <p>{appointment.diagnosis?.notes || "General investigation and routine checkup."}</p>

        {appointment.diagnosis?.medicines && (
          <>
            <h4 style={{ marginTop: '20px' }}>Prescribed Medication</h4>
            <ul className="medicine-list">
              {(() => {
                try {
                  const meds = JSON.parse(appointment.diagnosis.medicines);
                  if (Array.isArray(meds)) {
                    return meds.map((med: any, idx: number) => (
                      <li key={idx}>
                        {med.name} ({med.dosage} - {med.time}) x {med.qty}
                      </li>
                    ));
                  }
                } catch (e) {
                  return appointment.diagnosis.medicines.split(",").map((med, idx) => (
                    <li key={idx}>{med.trim()}</li>
                  ));
                }
              })()}
            </ul>
          </>
        )}
      </div>

      <table className="bill-table">
        <thead>
          <tr>
            <th>Description</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, idx) => (
            <tr key={idx}>
              <td>{item.description}</td>
              <td style={{ textAlign: 'right' }}>₹{item.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="bill-footer">
        <div className="footer-summary">
          <div className="footer-row">
            <span>Subtotal</span>
            <span>₹{invoice.total}</span>
          </div>
          {hasInsurance && (
            <div className="footer-row" style={{ color: '#10b981' }}>
              <span>Insurance Coverage</span>
              <span>-₹{(invoice.total * 0.8).toFixed(2)}</span>
            </div>
          )}
          <div className="footer-row">
            <span>Payment Method</span>
            <span>{paymentMethod}</span>
          </div>
          <div className="footer-total">
            <span>Amount Paid</span>
            <span>₹{amountPayable}</span>
          </div>
        </div>

        <div className="seal-area">
          <div className="signature">Recipient's Signature</div>
          <div className="signature">
            <div style={{ fontWeight: 800, color: '#1e293b' }}>Shivavishnukumar Chandrasekar</div>
            <div style={{ fontSize: '0.7rem', marginBottom: '4px' }}>Hospital Managing Director</div>
            Authorized Signatory
          </div>
        </div>
      </div>

      <p style={{ textAlign: 'center', fontSize: '0.8rem', color: '#94a3b8', marginTop: '40px' }}>
        This is a computer-generated document. No physical signature required.
      </p>
    </div>
  );
}

