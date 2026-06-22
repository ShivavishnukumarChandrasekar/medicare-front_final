import { useState, useEffect, useRef } from "react";
import { Appointment, updateConsultation, AVAILABLE_LAB_TESTS, updatePatientName, PatientProfile, InventoryItem, getInventory, adjustStock } from "../../services";
import toast from "react-hot-toast";

interface Props {
    appointment: Appointment | null;
    onComplete: () => void;
}

type MedicineItem = {
    name: string;
    dosage: string;
    time: string;
    qty: number;
};

export default function ConsultationView({ appointment, onComplete }: Props) {
    const [notes, setNotes] = useState("");
    const [chiefComplaint, setChiefComplaint] = useState("");
    const [vitals, setVitals] = useState({ bp: "", temp: "", weight: "", pulse: "" });

    // Patient Name Edit State
    const [isEditingName, setIsEditingName] = useState(false);
    const [editedName, setEditedName] = useState("");

    // Medicine State
    const [medicineInput, setMedicineInput] = useState("");
    const [dosageInput, setDosageInput] = useState("");
    const [timeInput, setTimeInput] = useState("");
    const [qtyInput, setQtyInput] = useState("1");
    const [medicinesList, setMedicinesList] = useState<MedicineItem[]>([]);
    const [showMedSuggestions, setShowMedSuggestions] = useState(false);
    const [inventory, setInventory] = useState<InventoryItem[]>([]);

    // Lab Test State
    const [labTestInput, setLabTestInput] = useState("");
    const [labTests, setLabTests] = useState<string[]>([]);
    const [showLabSuggestions, setShowLabSuggestions] = useState(false);

    const [saving, setSaving] = useState(false);

    // Refs for click outside handling (simplified)
    const medWrapperRef = useRef<HTMLDivElement>(null);
    const labWrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (appointment) {
            setNotes("");
            setChiefComplaint("");
            setVitals({ bp: "", temp: "", weight: "", pulse: "" });
            setMedicinesList([]);
            setLabTests([]);
            setMedicineInput("");
            setDosageInput("");
            setTimeInput("");
            setQtyInput("1");
            setLabTestInput("");
            setEditedName(appointment.patientName);
            setIsEditingName(false);

            // Fetch inventory
            getInventory().then(setInventory).catch(() => toast.error("Failed to fetch medicine inventory"));

            // Ensure walk-in patients have a profile so they are searchable in history
            if (appointment.slot === "Walk-in") {
                const profileKey = `mock_profile_${appointment.patientId}`;
                if (!localStorage.getItem(profileKey)) {
                    const newProfile: PatientProfile = {
                        id: appointment.patientId,
                        name: appointment.patientName,
                        email: "",
                        phone: "",
                        dob: "",
                        bloodGroup: "",
                        address: "",
                        imageUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(appointment.patientName)}&background=random`
                    };
                    localStorage.setItem(profileKey, JSON.stringify(newProfile));
                }
            }
        }
    }, [appointment]);

    // Close suggestions when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (medWrapperRef.current && !medWrapperRef.current.contains(event.target as Node)) {
                setShowMedSuggestions(false);
            }
            if (labWrapperRef.current && !labWrapperRef.current.contains(event.target as Node)) {
                setShowLabSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!appointment) {
        return (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '32px', fontSize: '1.2rem' }}>
                Select a patient from the queue to start consultation.
            </div>
        );
    }

    // --- Medicine Handlers ---
    const filteredMedicines = inventory.filter(m =>
        m.name.toLowerCase().includes(medicineInput.toLowerCase())
    );

    const addMedicine = () => {
        if (!medicineInput.trim() || !dosageInput.trim() || !timeInput.trim() || !qtyInput.trim()) {
            toast.error("Please fill Medicine Name, Dosage, Time, and Quantity");
            return;
        }

        const qty = parseInt(qtyInput);
        if (isNaN(qty) || qty <= 0) {
            toast.error("Invalid quantity");
            return;
        }

        // Final stock check
        const selectedMed = inventory.find(m => m.name === medicineInput);
        if (selectedMed) {
            if (selectedMed.stock <= 0) {
                toast.error(`${medicineInput} is currently Out of Stock!`);
                return;
            }
            if (selectedMed.stock < qty) {
                toast.error(`Only ${selectedMed.stock} units of ${medicineInput} available.`);
                return;
            }
        }

        // Immediate Stock Adjustment
        adjustStock(medicineInput, -qty).then(setInventory).catch(e => toast.error("Stock sync failed"));

        setMedicinesList([...medicinesList, {
            name: medicineInput,
            dosage: dosageInput,
            time: timeInput,
            qty
        }]);
        setMedicineInput("");
        setDosageInput("");
        setTimeInput("");
        setQtyInput("1");
        setShowMedSuggestions(false);
    };

    const removeMedicine = (index: number) => {
        const item = medicinesList[index];
        // Revert Stock immediately
        adjustStock(item.name, item.qty).then(setInventory).catch(e => toast.error("Stock revert failed"));
        setMedicinesList(medicinesList.filter((_, i) => i !== index));
    };

    // --- Lab Test Handlers ---
    const filteredLabs = AVAILABLE_LAB_TESTS.filter(l =>
        l.toLowerCase().includes(labTestInput.toLowerCase()) && !labTests.includes(l)
    );

    const addLabTest = (testName?: string) => {
        const val = testName || labTestInput;
        if (!val.trim()) return;
        if (labTests.includes(val.trim())) {
            toast.error("Test already added");
            return;
        }
        setLabTests([...labTests, val.trim()]);
        setLabTestInput("");
        setShowLabSuggestions(false);
    };

    const removeLabTest = (index: number) => {
        setLabTests(labTests.filter((_, i) => i !== index));
    };

    const handleUpdateName = async () => {
        if (!appointment) return;
        if (!editedName.trim()) {
            toast.error("Name cannot be empty");
            return;
        }
        try {
            await updatePatientName(appointment.patientId, editedName.trim());
            appointment.patientName = editedName.trim(); // Update locally
            setIsEditingName(false);
            toast.success("Patient name updated!");
        } catch (e) {
            toast.error("Failed to update name");
        }
    };

    // --- Save ---
    const handleSave = async () => {
        if (!notes && medicinesList.length === 0) {
            toast.error("Please enter diagnosis or prescribe medicines");
            return;
        }
        setSaving(true);
        const toastId = toast.loading("Saving consultation...");

        // Format medicines as JSON for structured processing (Billing & Stock)
        const medsString = JSON.stringify(medicinesList);

        try {
            await updateConsultation(appointment.id, { notes, medicines: medsString }, labTests);
            toast.success("Consultation saved!", { id: toastId });
            onComplete();
        } catch (e) {
            toast.error("Failed to save", { id: toastId });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div style={{ flex: 1 }}>
                        {isEditingName ? (
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <input
                                    type="text"
                                    value={editedName}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    style={{ fontSize: '1.5rem', fontWeight: 700, padding: '4px 8px', borderRadius: '4px', border: '2px solid #2563eb', outline: 'none', width: '300px' }}
                                    autoFocus
                                />
                                <button onClick={handleUpdateName} style={{ background: '#22c55e', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Save</button>
                                <button onClick={() => { setIsEditingName(false); setEditedName(appointment.patientName); }} style={{ background: '#64748b', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#0f172a' }}>{appointment.patientName}</h1>
                                <button
                                    onClick={() => setIsEditingName(true)}
                                    style={{ background: '#eff6ff', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '0.9rem', padding: '4px 12px', borderRadius: '8px', fontWeight: 600 }}
                                >
                                    ✎ Edit Name
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '20px', color: '#475569', fontSize: '0.9rem' }}>
                    <span>Patient ID: {appointment.patientId}</span>
                    <span>Reviewing: {appointment.doctorName}</span>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', flex: 1 }}>
                {/* Vitals Section */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>BP (mmHg)</label>
                        <input
                            type="text"
                            placeholder="120/80"
                            value={vitals.bp}
                            onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>Temp (°F)</label>
                        <input
                            type="text"
                            placeholder="98.6"
                            value={vitals.temp}
                            onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>Weight (kg)</label>
                        <input
                            type="text"
                            placeholder="70"
                            value={vitals.weight}
                            onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>Pulse (bpm)</label>
                        <input
                            type="text"
                            placeholder="72"
                            value={vitals.pulse}
                            onChange={(e) => setVitals({ ...vitals, pulse: e.target.value })}
                            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                    </div>
                </div>

                {/* Chief Complaint */}
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#334155' }}>Chief Complaint</label>
                    <input
                        type="text"
                        value={chiefComplaint}
                        onChange={(e) => setChiefComplaint(e.target.value)}
                        placeholder="Main reason for visit..."
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
                    />
                </div>

                {/* Diagnosis */}
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#334155' }}>Diagnosis Notes</label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Enter clinical notes, symptoms, diagnosis..."
                        style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', fontFamily: 'inherit', resize: 'vertical' }}
                    />
                </div>

                {/* Medicines */}
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#334155' }}>Prescribe Medicines</label>

                    <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'flex-start' }}>
                        <div style={{ flex: 2, position: 'relative' }} ref={medWrapperRef}>
                            <input
                                type="text"
                                value={medicineInput}
                                onChange={(e) => {
                                    setMedicineInput(e.target.value);
                                    setShowMedSuggestions(true);
                                }}
                                onFocus={() => setShowMedSuggestions(true)}
                                placeholder="Medicine Name"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                            />
                            {showMedSuggestions && medicineInput && filteredMedicines.length > 0 && (
                                <ul style={{
                                    position: 'absolute', top: '100%', left: 0, right: 0,
                                    background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px',
                                    zIndex: 10, maxHeight: '200px', overflowY: 'auto', margin: '4px 0 0', padding: 0, listStyle: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                }}>
                                    {filteredMedicines.map(m => (
                                        <li
                                            key={m.id}
                                            onClick={() => {
                                                if (m.stock > 0) {
                                                    setMedicineInput(m.name);
                                                    setShowMedSuggestions(false);
                                                }
                                            }}
                                            style={{
                                                padding: '10px 12px',
                                                cursor: m.stock > 0 ? 'pointer' : 'not-allowed',
                                                borderBottom: '1px solid #f1f5f9',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                opacity: m.stock > 0 ? 1 : 0.6,
                                                background: m.stock === 0 ? '#fff1f2' : (m.stock <= m.minStock ? '#fffbeb' : 'white')
                                            }}
                                            onMouseEnter={(e) => {
                                                if (m.stock > 0) e.currentTarget.style.background = '#f8fafc';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = m.stock === 0 ? '#fff1f2' : (m.stock <= m.minStock ? '#fffbeb' : 'white');
                                            }}
                                        >
                                            <div>
                                                <div style={{ fontWeight: 600, color: m.stock > 0 ? '#1e293b' : '#94a3b8' }}>{m.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: m.stock > 0 ? '#64748b' : '#cbd5e1' }}>
                                                    Stock: {m.stock} {m.unit}
                                                </div>
                                            </div>
                                            {m.stock === 0 ? (
                                                <span style={{ fontSize: '0.6rem', padding: '2px 6px', background: '#ef4444', color: 'white', borderRadius: '4px', fontWeight: 800 }}>OUT OF STOCK</span>
                                            ) : m.stock <= m.minStock && (
                                                <span style={{ fontSize: '0.6rem', padding: '2px 6px', background: '#f59e0b', color: 'white', borderRadius: '4px', fontWeight: 800 }}>LOW STOCK</span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <div style={{ flex: 1 }}>
                            <select
                                value={dosageInput}
                                onChange={(e) => setDosageInput(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                            >
                                <option value="">Dosage</option>
                                <option value="Breakfast">Breakfast</option>
                                <option value="Lunch">Lunch</option>
                                <option value="Dinner">Dinner</option>
                            </select>
                        </div>
                        <div style={{ flex: 1 }}>
                            <select
                                value={timeInput}
                                onChange={(e) => setTimeInput(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                            >
                                <option value="">Time</option>
                                <option value="Before Food">Before Food</option>
                                <option value="After Food">After Food</option>
                            </select>
                        </div>
                        <div style={{ width: '80px' }}>
                            <input
                                type="number"
                                value={qtyInput}
                                onChange={(e) => setQtyInput(e.target.value)}
                                placeholder="Qty"
                                min="1"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                                onKeyDown={(e) => e.key === 'Enter' && addMedicine()}
                            />
                        </div>
                        <button
                            onClick={addMedicine}
                            style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
                        >
                            Add
                        </button>
                    </div>

                    {medicinesList.length > 0 && (
                        <div style={{ background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead style={{ background: '#e2e8f0', color: '#475569' }}>
                                    <tr>
                                        <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600 }}>Medicine</th>
                                        <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600 }}>Dosage</th>
                                        <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600 }}>Time</th>
                                        <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600 }}>Qty</th>
                                        <th style={{ padding: '8px 12px', width: '40px' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {medicinesList.map((m, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '8px 12px' }}>{m.name}</td>
                                            <td style={{ padding: '8px 12px' }}>{m.dosage}</td>
                                            <td style={{ padding: '8px 12px' }}>{m.time}</td>
                                            <td style={{ padding: '8px 12px', fontWeight: 700, color: '#2563eb' }}>{m.qty}</td>
                                            <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                                                <button
                                                    onClick={() => removeMedicine(i)}
                                                    style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                                                >
                                                    ×
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Lab Tests */}
                <div style={{ marginTop: '12px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#334155' }}>Request Lab Tests</label>
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '8px', position: 'relative' }} ref={labWrapperRef}>
                        <div style={{ flex: 1 }}>
                            <input
                                type="text"
                                value={labTestInput}
                                onChange={(e) => {
                                    setLabTestInput(e.target.value);
                                    setShowLabSuggestions(true);
                                }}
                                onFocus={() => setShowLabSuggestions(true)}
                                onKeyDown={(e) => e.key === 'Enter' && addLabTest()}
                                placeholder="Search & Add Lab Tests"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                            />
                            {showLabSuggestions && labTestInput && filteredLabs.length > 0 && (
                                <ul style={{
                                    position: 'absolute', top: '100%', left: 0, right: '60px',
                                    background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px',
                                    zIndex: 10, maxHeight: '200px', overflowY: 'auto', margin: '4px 0 0', padding: 0, listStyle: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                }}>
                                    {filteredLabs.map(l => (
                                        <li
                                            key={l}
                                            onClick={() => addLabTest(l)}
                                            style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f1f5f9' }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                                        >
                                            {l}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <button
                            onClick={() => addLabTest()}
                            style={{ padding: '10px 16px', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer' }}
                        >
                            Add
                        </button>
                    </div>
                    {labTests.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {labTests.map((test, i) => (
                                <div key={i} style={{ background: '#eff6ff', color: '#2563eb', padding: '6px 14px', borderRadius: '20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #dbeafe' }}>
                                    {test}
                                    <button
                                        onClick={() => setLabTests(labTests.filter((_, idx) => idx !== i))}
                                        style={{ border: 'none', background: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '1.1rem', lineHeight: 1, padding: 0, opacity: 0.7 }}
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        style={{
                            padding: '12px 32px',
                            fontSize: '1rem',
                            background: '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            opacity: saving ? 0.7 : 1,
                            fontWeight: 600,
                            boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
                        }}
                    >
                        {saving ? "Completing..." : "Complete Consultation"}
                    </button>
                </div>
            </div>
        </div>
    );
}
