export type Role = "patient" | "doctor" | "reception" | "admin";
export type LoginRequest = { email: string; password: string };
export type LoginResponse = { token: string; userId: string; role: Role; name: string };

export type PatientProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  bloodGroup: string;
  address: string;
  imageUrl?: string;
  qrCodeUrl?: string; // Simulated QR code
};

export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  rating: number;
  imageUrl: string;
  availableSlots: string[];
  status: 'online' | 'offline';
};

export type AppointmentStatus = "upcoming" | "completed" | "cancelled" | "settled";

export type Diagnosis = {
  notes: string;
  medicines: string;
};


export type LabTest = {
  id: string;
  testName: string;
  status: "requested" | "completed";
  date: string;
};

export type ChangeRequest = {
  type: 'cancel' | 'reschedule';
  newDate?: string;
  newSlot?: string;
  date: string; // Request date
  reason?: string;
};

export type Appointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  patientId: string;
  patientName: string; // Denormalized for ease
  date: string;
  slot: string;
  status: AppointmentStatus;
  diagnosis?: Diagnosis;
  labTests?: LabTest[];
  pendingChange?: ChangeRequest;
  token?: string; // Token for waiting room
  vitals?: { bp: string; pulse: string; temp: string }; // Triage at reception
};

export type PaymentMethod = "Cash" | "Card" | "UPI" | "Insurance";

export type InvoiceItem = {
  description: string;
  amount: number;
};

export type Invoice = {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  date: string;
  items: InvoiceItem[];
  total: number;
  status: "pending" | "paid";
  paymentMethod?: PaymentMethod;
  hasInsurance?: boolean;
};

export const PRICING = {
  CONSULTATION: 500,
  MEDICINE_BASE: 100,
  LAB_TEST_BASE: 350
};

export type MedicalRecord = {
  id: string;
  patientId: string;
  type: "Prescription" | "Lab Report" | "Scan" | "Medical Follow Up" | "Other";
  title: string;
  date: string;
  url: string; // In a real app this would be a file URL
  details?: {
    notes?: string;
    medicines?: string;
    labTests?: string[];
    doctorName?: string;
    billedValue?: number;
    billingStatus?: "pending" | "paid";
    appointmentId?: string;
  };
};


export const AVAILABLE_LAB_TESTS = [
  "Complete Blood Count (CBC)",
  "Lipid Profile",
  "Liver Function Test (LFT)",
  "Kidney Function Test (KFT)",
  "Blood Sugar (Fasting)",
  "HbA1c",
  "Thyroid Profile (T3, T4, TSH)",
  "Urine Complete Analysis",
  "X-Ray Chest PA View",
  "Ultrasound Abdomen"
];

export type Notification = {
  id: string;
  userId: string;
  message: string;
  date: string;
  read: boolean;
};

// --- Mock Data Management ---

const MOCK_DOCTORS: Doctor[] = [
  { id: "d1", name: "Dr. Sarah D'Souza", specialty: "Cardiology", experience: "12 years", rating: 4.8, imageUrl: "https://ui-avatars.com/api/?name=Sarah+DSouza&background=random", availableSlots: ["09:00 AM", "10:30 AM", "02:00 PM"], status: 'online' },
  { id: "d2", name: "Dr. Raj Patel", specialty: "Orthopedics", experience: "8 years", rating: 4.6, imageUrl: "https://ui-avatars.com/api/?name=Raj+Patel&background=random", availableSlots: ["11:00 AM", "03:30 PM", "05:00 PM"], status: 'online' },
  { id: "d3", name: "Dr. Emily Chen", specialty: "Dermatology", experience: "5 years", rating: 4.9, imageUrl: "https://ui-avatars.com/api/?name=Emily+Chen&background=random", availableSlots: ["09:30 AM", "12:00 PM", "04:00 PM"], status: 'online' },
  { id: "d4", name: "Dr. Michael Fernandes", specialty: "General Medicine", experience: "15 years", rating: 4.7, imageUrl: "https://ui-avatars.com/api/?name=Michael+Fernandes&background=random", availableSlots: ["08:00 AM", "10:00 AM", "01:00 PM", "06:00 PM"], status: 'online' },
];

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  stock: number;
  minStock: number;
  unit: string;
  price: number;
};


export type UserRole = "admin" | "doctor" | "reception" | "patient";

export type User = {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  permissions: string[];
  status?: "active" | "suspended" | "deactivated";
};

export type SecurityAlert = {
  id: string;
  userId: string;
  userName: string;
  email: string;
  timestamp: string;
  type: "unauthorized_login";
  message: string;
};

export type ContactRequest = {
  id: string;
  name: string;
  email: string;
  message: string;
  timestamp: string;
  status: "pending" | "resolved";
};

export type AdminStats = {
  totalRevenue: number;
  revenueGrowth: number;
  totalPatients: number;
  patientGrowth: number;
  activeDoctors: number;
  pharmacyAlerts: number;
  revenueTimeline: { date: string, amount: number }[];
};

function initMockData() {
  if (!localStorage.getItem("mock_users")) {
    const MOCK_USERS: User[] = [
      { email: "admin@medicare.com", password: "admin123", role: "admin", userId: "u-admin", name: "Admin", permissions: ["all"], status: "active" },
      { email: "doctor@medicare.com", password: "doctor123", role: "doctor", userId: "u-doctor", name: "Dr. Michael Ross", permissions: ["prescribe", "view_history"], status: "active" },
      { email: "reception@medicare.com", password: "reception123", role: "reception", userId: "u-reception", name: "Priya Sharma", permissions: ["billing", "registration"], status: "active" },
      { email: "patient@medicare.com", password: "patient123", role: "patient", userId: "u-patient", name: "Aditya Kumar", permissions: ["view_records"], status: "active" }
    ];
    localStorage.setItem("mock_users", JSON.stringify(MOCK_USERS));
  }

  if (!localStorage.getItem("mock_profile_u-patient")) {
    const profile: PatientProfile = {
      id: "MED-PT-2024-001",
      name: "Aditya Kumar",
      email: "patient@medicare.com",
      phone: "+91 98765 43210",
      dob: "1990-05-15",
      bloodGroup: "O+",
      address: "123, Wellness Ave, Bangalore, 560001",
      imageUrl: "https://ui-avatars.com/api/?name=Aditya+Kumar&background=0D8ABC&color=fff&size=128",
      qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MED-PT-2024-001"
    };
    localStorage.setItem("mock_profile_u-patient", JSON.stringify(profile));
  }

  if (!localStorage.getItem("mock_profile_u-patient-2")) {
    const profile: PatientProfile = {
      id: "MED-PT-2024-002",
      name: "Alice Smith",
      email: "alice@example.com",
      phone: "+91 98765 00002",
      dob: "1992-08-20",
      bloodGroup: "A+",
      address: "456, Serenity St, Bangalore",
      imageUrl: "https://ui-avatars.com/api/?name=Alice+Smith&background=f472b6&color=fff&size=128"
    };
    localStorage.setItem("mock_profile_u-patient-2", JSON.stringify(profile));
  }

  if (!localStorage.getItem("mock_profile_u-patient-3")) {
    const profile: PatientProfile = {
      id: "MED-PT-2024-003",
      name: "Bob Jones",
      email: "bob@example.com",
      phone: "+91 98765 00003",
      dob: "1985-12-10",
      bloodGroup: "B+",
      address: "789, Greenway Lane, Bangalore",
      imageUrl: "https://ui-avatars.com/api/?name=Bob+Jones&background=34d399&color=fff&size=128"
    };
    localStorage.setItem("mock_profile_u-patient-3", JSON.stringify(profile));
  }

  if (!localStorage.getItem("mock_appointments")) {
    const appointments: Appointment[] = [
      { id: "a1", doctorId: "d4", doctorName: "Dr. Michael Fernandes", specialty: "General Medicine", patientId: "u-patient", patientName: "Aditya Kumar", date: new Date().toISOString().split('T')[0], slot: "10:00 AM", status: "upcoming" },
      { id: "a2", doctorId: "d3", doctorName: "Dr. Emily Chen", specialty: "Dermatology", patientId: "u-patient", patientName: "Aditya Kumar", date: "2023-11-20", slot: "09:30 AM", status: "upcoming" }
    ];
    localStorage.setItem("mock_appointments", JSON.stringify(appointments));
  }

  if (!localStorage.getItem("mock_records")) {
    const records: MedicalRecord[] = [
      { id: "r1", patientId: "u-patient", type: "Lab Report", title: "Blood Test - CBC", date: "2023-10-14", url: "#" },
      { id: "r2", patientId: "u-patient", type: "Prescription", title: "Cardiology Follow-up", date: "2023-10-15", url: "#" }
    ];
    localStorage.setItem("mock_records", JSON.stringify(records));
  }

  if (!localStorage.getItem("mock_inventory")) {
    const inventory: InventoryItem[] = [
      { id: "inv-1", name: "Paracetamol 500mg", category: "Analgesics", stock: 150, minStock: 50, unit: "Tablets", price: 5 },
      { id: "inv-2", name: "Amoxicillin 250mg", category: "Antibiotics", stock: 20, minStock: 30, unit: "Capsules", price: 12 },
      { id: "inv-3", name: "Ibuprofen 400mg", category: "Analgesics", stock: 85, minStock: 40, unit: "Tablets", price: 8 },
      { id: "inv-4", name: "Cetirizine 10mg", category: "Antihistamines", stock: 120, minStock: 50, unit: "Tablets", price: 10 },
      { id: "inv-5", name: "Insulin Pen", category: "Diabetes", stock: 5, minStock: 10, unit: "Packs", price: 450 }
    ];
    localStorage.setItem("mock_inventory", JSON.stringify(inventory));
  }

  if (!localStorage.getItem("mock_doctors")) {
    localStorage.setItem("mock_doctors", JSON.stringify(MOCK_DOCTORS));
  }
}

// Initializing on module load for dev convenience
if (import.meta.env.DEV) {
  initMockData();

  // Force inject appointments for doctor d4 for TODAY if not present
  const today = new Date().toISOString().split('T')[0];
  const storedApps = localStorage.getItem("mock_appointments");
  let apps: Appointment[] = storedApps ? JSON.parse(storedApps) : [];

  const hasTodayApps = apps.some(a => a.doctorId === 'd4' && a.date === today && a.status === 'upcoming');

  if (!hasTodayApps) {
    const newApps: Appointment[] = [
      { id: "mock_a1", doctorId: "d4", doctorName: "Dr. Michael Fernandes", specialty: "General Medicine", patientId: "u-patient", patientName: "Aditya Kumar", date: today, slot: "10:00 AM", status: "upcoming" },
      { id: "mock_a2", doctorId: "d4", doctorName: "Dr. Michael Fernandes", specialty: "General Medicine", patientId: "u-patient-2", patientName: "Alice Smith", date: today, slot: "11:30 AM", status: "upcoming" },
      { id: "mock_a3", doctorId: "d4", doctorName: "Dr. Michael Fernandes", specialty: "General Medicine", patientId: "u-patient-3", patientName: "Bob Jones", date: today, slot: "02:00 PM", status: "upcoming" }
    ];
    // Remove old conflicting mock_a* to avoid dupes if re-running
    apps = apps.filter(a => !a.id.startsWith("mock_a"));
    localStorage.setItem("mock_appointments", JSON.stringify([...apps, ...newApps]));
    console.log("Injected mock appointments for today");
  }
}

function getMockUsers(): User[] {
  const users = localStorage.getItem("mock_users");
  return users ? JSON.parse(users) : [];
}

export async function getUsers(): Promise<User[]> {
  return new Promise((resolve) => {
    resolve(getMockUsers());
  });
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<void> {
  return new Promise((resolve, reject) => {
    const users = getMockUsers();
    const idx = users.findIndex(u => u.userId === userId);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...updates };
      localStorage.setItem("mock_users", JSON.stringify(users));
      resolve();
    } else {
      reject("User not found");
    }
  });
}

function updateMockUserPassword(email: string, newPass: string) {
  const users = getMockUsers();
  const idx = users.findIndex((u: any) => u.email === email);
  if (idx !== -1) {
    users[idx].password = newPass;
    localStorage.setItem("mock_users", JSON.stringify(users));
    return true;
  }
  return false;
}

// --- Security Alerts ---

function getMockSecurityAlerts(): SecurityAlert[] {
  const alerts = localStorage.getItem("mock_security_alerts");
  return alerts ? JSON.parse(alerts) : [];
}

export async function getSecurityAlerts(): Promise<SecurityAlert[]> {
  return new Promise((resolve) => {
    resolve(getMockSecurityAlerts());
  });
}

function logSecurityAlert(user: User) {
  const alerts = getMockSecurityAlerts();
  const newAlert: SecurityAlert = {
    id: "alert-" + Date.now(),
    userId: user.userId,
    userName: user.name,
    email: user.email,
    timestamp: new Date().toISOString(),
    type: "unauthorized_login",
    message: `Deactivated user ${user.name} (${user.email}) attempted to access the portal.`
  };
  localStorage.setItem("mock_security_alerts", JSON.stringify([newAlert, ...alerts].slice(0, 50)));
}

// --- Contact Requests ---

function getMockContactRequests(): ContactRequest[] {
  const requests = localStorage.getItem("mock_contact_requests");
  return requests ? JSON.parse(requests) : [];
}

export async function getContactRequests(): Promise<ContactRequest[]> {
  return new Promise((resolve) => {
    resolve(getMockContactRequests());
  });
}

export async function submitContactRequest(name: string, email: string, message: string): Promise<void> {
  return new Promise((resolve) => {
    const requests = getMockContactRequests();
    const newRequest: ContactRequest = {
      id: "contact-" + Date.now(),
      name,
      email,
      message,
      timestamp: new Date().toISOString(),
      status: "pending"
    };
    localStorage.setItem("mock_contact_requests", JSON.stringify([newRequest, ...requests]));
    resolve();
  });
}

export async function updateContactRequestStatus(requestId: string, status: "pending" | "resolved"): Promise<void> {
  return new Promise((resolve, reject) => {
    const requests = getMockContactRequests();
    const idx = requests.findIndex(r => r.id === requestId);
    if (idx !== -1) {
      requests[idx].status = status;
      localStorage.setItem("mock_contact_requests", JSON.stringify(requests));
      resolve();
    } else {
      reject("Request not found");
    }
  });
}

// --- Auth Services ---

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  if (import.meta.env.DEV) {
    const users = getMockUsers();
    const found = users.find((u: any) => u.email === payload.email && u.password === payload.password);

    if (found) {
      if (found.status === "deactivated") {
        logSecurityAlert(found);
        throw new Error("Your Access has been Terminate from Login In . Kindly Contact the Admin Department");
      }
      // If logging in as doctor 'u-doctor', link to 'd4' for demo purposes
      let userId = found.userId;
      if (found.role === "doctor") userId = "d4"; // Force link to Dr. Michael Ross

      return Promise.resolve({
        token: "dev-token-" + found.role,
        userId: userId,
        role: found.role,
        name: found.name || "User"
      });
    }
    throw new Error("Invalid credentials");
  }
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Login failed");
  return res.json();
}

// Mock OTP storage (in memory)
const MOCK_OTPS: Record<string, string> = {};

export async function sendMockOtp(email: string): Promise<{ ok: boolean, message: string }> {
  // Check if user exists
  const users = getMockUsers();
  const exists = users.find((u: any) => u.email === email);

  if (!exists) {
    return new Promise(resolve => setTimeout(() => resolve({ ok: true, message: "OTP sent if email exists" }), 800));
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  MOCK_OTPS[email] = otp;
  console.log(`[MOCK AUTH] OTP for ${email} is ${otp}`);

  return new Promise(resolve => setTimeout(() => resolve({ ok: true, message: `OTP sent! (It is ${otp})` }), 1000));
}

export async function verifyMockOtp(email: string, otp: string): Promise<boolean> {
  return new Promise(resolve => {
    setTimeout(() => {
      if (MOCK_OTPS[email] && MOCK_OTPS[email] === otp) {
        delete MOCK_OTPS[email];
        resolve(true);
      } else {
        resolve(false);
      }
    }, 800);
  });
}

export async function resetPasswordWithOtp(email: string, newPass: string): Promise<boolean> {
  return new Promise(resolve => {
    setTimeout(() => {
      const success = updateMockUserPassword(email, newPass);
      resolve(success);
    }, 800);
  });
}

// --- Patient Services ---

export async function getPatientProfile(): Promise<PatientProfile> {
  const profile = localStorage.getItem("mock_profile_u-patient");
  return profile ? JSON.parse(profile) : Promise.reject("Profile not found");
}

export async function getDoctors(): Promise<Doctor[]> {
  const docsStr = localStorage.getItem("mock_doctors");
  const docs: Doctor[] = docsStr ? JSON.parse(docsStr) : MOCK_DOCTORS;
  // Ensure every doctor has a status (default to 'online' if missing)
  return docs.map(d => ({ ...d, status: d.status || 'online' }));
}

export async function getAppointments(): Promise<Appointment[]> {
  const apps = localStorage.getItem("mock_appointments");
  return apps ? JSON.parse(apps) : [];
}

export async function bookAppointment(doctorId: string, slot: string, currentUserName: string): Promise<Appointment> {
  return new Promise((resolve, reject) => {
    setTimeout(async () => {
      try {
        const appsStr = localStorage.getItem("mock_appointments");
        const apps: Appointment[] = appsStr ? JSON.parse(appsStr) : [];

        const doctors = await getDoctors();
        const doctor = doctors.find(d => d.id === doctorId);

        if (!doctor) throw new Error("Doctor not found");
        if (doctor.status === 'offline') throw new Error("This specialist is currently offline and not accepting bookings.");

        const newApp: Appointment = {
          id: "a" + Date.now().toString(),
          doctorId,
          doctorName: doctor.name,
          specialty: doctor.specialty,
          patientId: "u-patient",
          patientName: currentUserName,
          date: new Date().toISOString().split('T')[0],
          slot,
          status: "upcoming"
        };

        const newAppsList = [...apps, newApp];
        localStorage.setItem("mock_appointments", JSON.stringify(newAppsList));
        resolve(newApp);
      } catch (error) {
        reject(error);
      }
    }, 800);
  });
}

export async function cancelAppointment(id: string, reason: string): Promise<boolean> {
  return new Promise(resolve => {
    setTimeout(() => {
      const apps = localStorage.getItem("mock_appointments");
      if (!apps) return resolve(false);
      const list: Appointment[] = JSON.parse(apps);
      const idx = list.findIndex(a => a.id === id);
      if (idx !== -1) {
        // Instead of cancelling directly, set a pending request
        list[idx].pendingChange = {
          type: 'cancel',
          date: new Date().toISOString(),
          reason
        };

        // Notify doctor
        const doctorId = list[idx].doctorId;
        addNotification(doctorId, `Patient ${list[idx].patientName || list[idx].patientId} requested to cancel appointment. Reason: ${reason}`);

        localStorage.setItem("mock_appointments", JSON.stringify(list));
        resolve(true);
      } else {
        resolve(false);
      }
    }, 500);
  });
}

export async function rescheduleAppointment(id: string, newDate: string, newSlot: string, reason: string): Promise<boolean> {
  return new Promise(async (resolve, reject) => {
    setTimeout(async () => {
      const apps = localStorage.getItem("mock_appointments");
      if (!apps) return resolve(false);
      const list: Appointment[] = JSON.parse(apps);
      const idx = list.findIndex(a => a.id === id);
      if (idx !== -1) {
        // Verify doctor is online
        const doctors = await getDoctors();
        const doctor = doctors.find(d => d.id === list[idx].doctorId);
        if (doctor && doctor.status === 'offline') {
          return reject(new Error("Cannot reschedule: Specialist is currently offline."));
        }

        const oldDate = list[idx].date;
        const oldSlot = list[idx].slot;

        // request reschedule
        list[idx].pendingChange = {
          type: 'reschedule',
          newDate: newDate,
          newSlot: newSlot,
          date: new Date().toISOString(),
          reason
        };

        // Notify doctor
        const doctorId = list[idx].doctorId;
        addNotification(doctorId, `Patient ${list[idx].patientName || list[idx].patientId} requested to reschedule. Reason: ${reason}`);

        localStorage.setItem("mock_appointments", JSON.stringify(list));
        resolve(true);
      } else {
        resolve(false);
      }
    }, 800);
  });
}

export async function getMedicalRecords(): Promise<MedicalRecord[]> {
  const recs = localStorage.getItem("mock_records");
  return recs ? JSON.parse(recs) : [];
}

export async function getMedicalRecordsForPatient(patientId: string): Promise<MedicalRecord[]> {
  const recs = localStorage.getItem("mock_records");
  if (!recs) return [];
  const allRecs: MedicalRecord[] = JSON.parse(recs);
  return allRecs.filter(r => r.patientId === patientId);
}

export async function uploadMedicalRecord(file: File): Promise<MedicalRecord> {
  return new Promise(resolve => {
    setTimeout(() => {
      const recs = localStorage.getItem("mock_records") ? JSON.parse(localStorage.getItem("mock_records")!) : [];
      const newRec: MedicalRecord = {
        id: "r" + Date.now(),
        patientId: "u-patient",
        type: "Other",
        title: file.name,
        date: new Date().toISOString().split('T')[0],
        url: URL.createObjectURL(file)
      };
      localStorage.setItem("mock_records", JSON.stringify([...recs, newRec]));
      resolve(newRec);
    }, 1000);
  });
}


// --- Doctor Services ---

export async function getDoctorAppointments(doctorId: string): Promise<Appointment[]> {
  return new Promise(resolve => {
    setTimeout(() => {
      const apps = localStorage.getItem("mock_appointments");
      if (!apps) return resolve([]);
      const list: Appointment[] = JSON.parse(apps);
      // Filter for this doctor and sort by date/time
      const doctorApps = list.filter(a => a.doctorId === doctorId && a.status === 'upcoming');
      resolve(doctorApps);
    }, 600);
  });
}

export async function searchPatients(query: string): Promise<PatientProfile[]> {
  return new Promise(resolve => {
    setTimeout(() => {
      const results: PatientProfile[] = [];
      const lowerQuery = query.toLowerCase();

      // Scan all localStorage keys for profiles
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("mock_profile_")) {
          try {
            const profile: PatientProfile = JSON.parse(localStorage.getItem(key)!);
            if (
              profile.name.toLowerCase().includes(lowerQuery) ||
              profile.id.toLowerCase().includes(lowerQuery)
            ) {
              results.push(profile);
            }
          } catch (e) {
            console.error("Error parsing profile during search", e);
          }
        }
      }

      resolve(results);
    }, 500);
  });
}

export async function updateConsultation(appointmentId: string, diagnosis: Diagnosis, labTests: string[]): Promise<boolean> {
  return new Promise(async (resolve) => {
    const apps = localStorage.getItem("mock_appointments");
    if (!apps) return resolve(false);
    const list: Appointment[] = JSON.parse(apps);
    const idx = list.findIndex(a => a.id === appointmentId);
    if (idx !== -1) {
      const appointment = list[idx];
      appointment.diagnosis = diagnosis;
      if (labTests.length > 0) {
        appointment.labTests = labTests.map((test, i) => ({
          id: "lt" + Date.now() + i,
          testName: test,
          status: "requested",
          date: new Date().toISOString().split('T')[0]
        }));
      }
      appointment.status = "completed";
      localStorage.setItem("mock_appointments", JSON.stringify(list));

      // --- OLD: Dynamic Stock Reduction (Removed to avoid double deduction) ---
      // Real-time stock is now handled incrementally by adjustStock in ConsultationView

      // --- Generate Medical Record ---
      // (Format medicines for display in patient record)
      let medDisplay = diagnosis.medicines;
      try {
        const meds = JSON.parse(diagnosis.medicines);
        if (Array.isArray(meds)) {
          medDisplay = meds.map(m => `${m.name} (${m.dosage} - ${m.time}) x ${m.qty}`).join(", ");
        }
      } catch (e) { }

      // --- Calculate Billed Value ---
      let totalValue = PRICING.CONSULTATION;
      try {
        const meds = JSON.parse(diagnosis.medicines);
        if (Array.isArray(meds)) {
          const inventory = JSON.parse(localStorage.getItem("mock_inventory") || "[]");
          meds.forEach(m => {
            const invItem = inventory.find((i: any) => i.name === m.name);
            const unitPrice = invItem ? invItem.price : PRICING.MEDICINE_BASE;
            totalValue += unitPrice * (m.qty || 1);
          });
        }
      } catch (e) {
        // Fallback if not JSON
        totalValue += diagnosis.medicines.split(",").length * PRICING.MEDICINE_BASE;
      }
      totalValue += labTests.length * PRICING.LAB_TEST_BASE;

      const recsStr = localStorage.getItem("mock_records");
      const recs: MedicalRecord[] = recsStr ? JSON.parse(recsStr) : [];
      const newRecord: MedicalRecord = {
        id: "r_consult_" + Date.now(),
        patientId: appointment.patientId,
        type: "Medical Follow Up",
        title: `Consultation Report - Dr. ${appointment.doctorName}`,
        date: new Date().toISOString().split('T')[0],
        url: "#",
        details: {
          notes: diagnosis.notes,
          medicines: medDisplay,
          labTests: labTests,
          doctorName: appointment.doctorName,
          billedValue: totalValue,
          billingStatus: "pending",
          appointmentId: appointment.id
        }
      };
      localStorage.setItem("mock_records", JSON.stringify([newRecord, ...recs]));
      resolve(true);
    } else {
      resolve(true);
    }
  });
}

export async function updatePatientName(patientId: string, newName: string): Promise<boolean> {
  return new Promise(resolve => {
    setTimeout(() => {
      // 1. Update Profile
      const profileKey = `mock_profile_${patientId}`;
      const profileStr = localStorage.getItem(profileKey);
      if (profileStr) {
        const profile = JSON.parse(profileStr);
        profile.name = newName;
        localStorage.setItem(profileKey, JSON.stringify(profile));
      }

      // 2. Update all Appointments (Denormalized)
      const appsStr = localStorage.getItem("mock_appointments");
      if (appsStr) {
        const apps: Appointment[] = JSON.parse(appsStr);
        const updatedApps = apps.map(a => a.patientId === patientId ? { ...a, patientName: newName } : a);
        localStorage.setItem("mock_appointments", JSON.stringify(updatedApps));
      }

      // 3. Update User Mock Data
      const usersStr = localStorage.getItem("mock_users");
      if (usersStr) {
        const users = JSON.parse(usersStr);
        const updatedUsers = users.map((u: any) => u.userId === patientId ? { ...u, name: newName } : u);
        localStorage.setItem("mock_users", JSON.stringify(updatedUsers));
      }

      resolve(true);
    }, 500);
  });
}

// --- Reception Services ---

export type WalkInPayload = {
  name: string;
  phone: string;
  gender: string;
  age: string;
  vitals?: { bp: string; pulse: string; temp: string };
};

export async function registerWalkInPatient(payload: WalkInPayload): Promise<{ patientId: string; token: string }> {
  return new Promise(async (resolve, reject) => {
    // Check doctor availability first
    const doctors = await getDoctors();
    const targetDoc = doctors.find(d => d.id === "d4"); // Defaulting to Dr. Michael for walk-ins
    if (targetDoc && targetDoc.status === 'offline') {
      return reject(new Error("Dr. Michael Fernandes is currently offline and cannot accept walk-ins."));
    }

    setTimeout(() => {
      const patientId = "MED-WALK-" + Date.now().toString().slice(-6);
      const token = "T-" + Math.floor(100 + Math.random() * 900);

      // Create profile
      const profile: PatientProfile = {
        id: patientId,
        name: payload.name,
        email: "",
        phone: payload.phone,
        dob: payload.age, // Storing age in dob field for mock simplicity
        bloodGroup: "",
        address: "",
        imageUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(payload.name)}&background=random`
      };
      localStorage.setItem(`mock_profile_${patientId}`, JSON.stringify(profile));

      // Add to today's appointments
      const appsStr = localStorage.getItem("mock_appointments");
      const apps: Appointment[] = appsStr ? JSON.parse(appsStr) : [];
      const today = new Date().toISOString().split('T')[0];

      const newApp: Appointment = {
        id: "a_walk_" + Date.now(),
        doctorId: "d4",
        doctorName: "Dr. Michael Fernandes",
        specialty: "General Medicine",
        patientId,
        patientName: payload.name,
        date: today,
        slot: "Walk-in",
        token,
        status: "upcoming",
        vitals: payload.vitals
      };

      localStorage.setItem("mock_appointments", JSON.stringify([...apps, newApp]));
      resolve({ patientId, token });
    }, 800);
  });
}

export async function getReceptionStats(): Promise<{ patientsToday: number, waiting: number, collections: number }> {
  const apps = await getAppointments();
  const today = new Date().toISOString().split('T')[0];
  const appsToday = apps.filter(a => a.date === today && a.status !== 'cancelled');

  const waiting = appsToday.filter(a => a.status === 'upcoming').length;

  const invsStr = localStorage.getItem("mock_invoices");
  const invoices: Invoice[] = invsStr ? JSON.parse(invsStr) : [];
  const collections = invoices
    .filter(i => i.date === today && i.status === 'paid')
    .reduce((sum, i) => sum + i.total, 0);

  return { patientsToday: appsToday.length, waiting, collections };
}

export async function getQueuedPatients(): Promise<Appointment[]> {
  const apps = await getAppointments();
  const today = new Date().toISOString().split('T')[0];
  return apps.filter(a => a.date === today && a.status !== 'cancelled');
}

export async function getInvoiceData(appointmentId: string): Promise<Invoice> {
  return new Promise(async (resolve, reject) => {
    const appsStr = localStorage.getItem("mock_appointments");
    const apps: Appointment[] = appsStr ? JSON.parse(appsStr) : [];
    const app = apps.find(a => a.id === appointmentId);

    if (!app) return reject("Appointment not found");

    const items: InvoiceItem[] = [
      { description: "Consultation Fee", amount: PRICING.CONSULTATION }
    ];

    if (app.diagnosis?.medicines) {
      try {
        const meds = JSON.parse(app.diagnosis.medicines);
        if (Array.isArray(meds)) {
          // Dynamic price lookup from inventory
          const inventory = await getInventory();
          meds.forEach(m => {
            const invItem = inventory.find(i => i.name === m.name);
            const unitPrice = invItem ? invItem.price : PRICING.MEDICINE_BASE;
            const lineTotal = unitPrice * (m.qty || 1);
            items.push({
              description: `Medicine: ${m.name} (Qty: ${m.qty})`,
              amount: lineTotal
            });
          });
        }
      } catch (e) {
        // Fallback for legacy comma-separated string
        const meds = app.diagnosis.medicines.split(", ");
        meds.forEach(m => {
          items.push({ description: `Medicine: ${m}`, amount: PRICING.MEDICINE_BASE });
        });
      }
    }

    if (app.labTests) {
      app.labTests.forEach(lt => {
        items.push({ description: `Lab Test: ${lt.testName}`, amount: PRICING.LAB_TEST_BASE });
      });
    }

    const total = items.reduce((sum, item) => sum + item.amount, 0);

    resolve({
      id: "INV-" + Date.now().toString().slice(-6),
      appointmentId: app.id,
      patientId: app.patientId,
      patientName: app.patientName,
      date: new Date().toISOString().split('T')[0],
      items,
      total,
      status: "pending"
    });
  });
}

export async function saveInvoice(invoice: Invoice): Promise<void> {
  const invsStr = localStorage.getItem("mock_invoices");
  const invoices: Invoice[] = invsStr ? JSON.parse(invsStr) : [];
  localStorage.setItem("mock_invoices", JSON.stringify([...invoices, { ...invoice, status: 'paid' }]));

  // Update appointment status to 'settled'
  const appsStr = localStorage.getItem("mock_appointments");
  if (appsStr) {
    const apps: Appointment[] = JSON.parse(appsStr);
    const updatedApps = apps.map(a => a.id === invoice.appointmentId ? { ...a, status: 'settled' as AppointmentStatus } : a);
    localStorage.setItem("mock_appointments", JSON.stringify(updatedApps));
  }

  // Update medical record status to 'paid'
  const recsStr = localStorage.getItem("mock_records");
  if (recsStr) {
    const recs: MedicalRecord[] = JSON.parse(recsStr);
    const updatedRecs = recs.map(r =>
      r.details?.appointmentId === invoice.appointmentId
        ? { ...r, details: { ...r.details, billingStatus: 'paid' as const } }
        : r
    );
    localStorage.setItem("mock_records", JSON.stringify(updatedRecs));
  }
}

// --- Notification Services ---

// --- Approval Workflow Services ---

export async function approveAppointmentChange(appointmentId: string): Promise<boolean> {
  return new Promise(resolve => {
    setTimeout(() => {
      const apps = localStorage.getItem("mock_appointments");
      if (!apps) return resolve(false);
      const list: Appointment[] = JSON.parse(apps);
      const idx = list.findIndex(a => a.id === appointmentId);

      if (idx !== -1 && list[idx].pendingChange) {
        const change = list[idx].pendingChange!;

        if (change.type === 'cancel') {
          list[idx].status = 'cancelled';
          addNotification(list[idx].patientId, `Your request to cancel appointment with ${list[idx].doctorName} was Approved.`);
        } else if (change.type === 'reschedule' && change.newDate && change.newSlot) {
          list[idx].date = change.newDate;
          list[idx].slot = change.newSlot;
          list[idx].status = 'upcoming'; // reinforce upcoming status
          addNotification(list[idx].patientId, `Your request to reschedule appointment with ${list[idx].doctorName} was Approved.`);
        }

        // Clear request
        delete list[idx].pendingChange;
        localStorage.setItem("mock_appointments", JSON.stringify(list));
        resolve(true);
      } else {
        resolve(false);
      }
    }, 500);
  });
}

export async function denyAppointmentChange(appointmentId: string): Promise<boolean> {
  return new Promise(resolve => {
    setTimeout(() => {
      const apps = localStorage.getItem("mock_appointments");
      if (!apps) return resolve(false);
      const list: Appointment[] = JSON.parse(apps);
      const idx = list.findIndex(a => a.id === appointmentId);

      if (idx !== -1 && list[idx].pendingChange) {
        // Just clear the request
        addNotification(list[idx].patientId, `Your request to ${list[idx].pendingChange!.type} appointment with ${list[idx].doctorName} was Denied.`);
        delete list[idx].pendingChange;
        localStorage.setItem("mock_appointments", JSON.stringify(list));
        resolve(true);
      } else {
        resolve(false);
      }
    }, 500);
  });
}

// --- Notification Services ---

function addNotification(userId: string, message: string) {
  const notifsStr = localStorage.getItem("mock_notifications");
  const notifs: Notification[] = notifsStr ? JSON.parse(notifsStr) : [];
  const newNotif: Notification = {
    id: "n" + Date.now(),
    userId,
    message,
    date: new Date().toISOString(),
    read: false
  };
  localStorage.setItem("mock_notifications", JSON.stringify([newNotif, ...notifs]));
}

export async function getNotifications(userId: string): Promise<Notification[]> {
  return new Promise(resolve => {
    setTimeout(() => {
      const notifsStr = localStorage.getItem("mock_notifications");
      const notifs: Notification[] = notifsStr ? JSON.parse(notifsStr) : [];
      resolve(notifs.filter(n => n.userId === userId));
    }, 400);
  });
}

// Reuse generic get for doctor specific wrapper if needed, or deprecate
export const getDoctorNotifications = getNotifications;
export const getPatientNotifications = getNotifications;

export async function markNotificationRead(id: string): Promise<void> {
  const notifsStr = localStorage.getItem("mock_notifications");
  if (!notifsStr) return;
  const notifs: Notification[] = JSON.parse(notifsStr);
  const idx = notifs.findIndex(n => n.id === id);
  if (idx !== -1) {
    notifs[idx].read = true;
    localStorage.setItem("mock_notifications", JSON.stringify(notifs));
  }
}

// --- Legacy Backups for compatibility ---

export async function fetchDoctorAvailability(): Promise<any[]> {
  return [];
}

export async function savePrescription(payload: any): Promise<{ id: string }> {
  return { id: "123" };
}

export async function uploadDocument(file: File): Promise<{ url: string }> {
  return { url: "mock_url" };
}

export async function resetPassword(email: string): Promise<{ ok: boolean }> {
  return Promise.resolve({ ok: true });
}

// --- Admin Services ---

export async function getAdminStats(): Promise<AdminStats> {
  return new Promise(resolve => {
    setTimeout(() => {
      const invsStr = localStorage.getItem("mock_invoices");
      const invoices: Invoice[] = invsStr ? JSON.parse(invsStr) : [];
      const appointments = JSON.parse(localStorage.getItem("mock_appointments") || "[]");
      const inventory = JSON.parse(localStorage.getItem("mock_inventory") || "[]");
      const doctors = JSON.parse(localStorage.getItem("mock_doctors") || "[]");

      const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
      const pharmacyAlerts = inventory.filter((item: InventoryItem) => item.stock <= item.minStock).length;

      // Group revenue by date for timeline
      const timelineMap: Record<string, number> = {};
      invoices.forEach(inv => {
        timelineMap[inv.date] = (timelineMap[inv.date] || 0) + inv.total;
      });
      const revenueTimeline = Object.entries(timelineMap).map(([date, amount]) => ({ date, amount })).sort((a, b) => a.date.localeCompare(b.date));

      resolve({
        totalRevenue,
        revenueGrowth: 15.4, // Mock growth
        totalPatients: new Set(appointments.map((a: any) => a.patientId)).size,
        patientGrowth: 8.2, // Mock growth
        activeDoctors: doctors.length,
        pharmacyAlerts,
        revenueTimeline
      });
    }, 600);
  });
}

export async function getInventory(): Promise<InventoryItem[]> {
  return new Promise(resolve => {
    setTimeout(() => {
      const inv = localStorage.getItem("mock_inventory");
      resolve(inv ? JSON.parse(inv) : []);
    }, 500);
  });
}

export async function updateInventoryItem(item: InventoryItem): Promise<void> {
  const inv = await getInventory();
  const idx = inv.findIndex(i => i.id === item.id);
  if (idx !== -1) {
    inv[idx] = item;
  } else {
    inv.push(item);
  }
  localStorage.setItem("mock_inventory", JSON.stringify(inv));
}

export async function deleteInventoryItem(id: string): Promise<void> {
  const inv = await getInventory();
  localStorage.setItem("mock_inventory", JSON.stringify(inv.filter(i => i.id !== id)));
}

export async function adjustStock(medicineName: string, delta: number): Promise<InventoryItem[]> {
  return new Promise(async (resolve) => {
    const inventory = await getInventory();
    const idx = inventory.findIndex(i => i.name === medicineName);
    if (idx !== -1) {
      inventory[idx].stock = Math.max(0, inventory[idx].stock + delta);
      localStorage.setItem("mock_inventory", JSON.stringify(inventory));
    }
    resolve(inventory);
  });
}

export async function updateDoctorSlots(doctorId: string, slots: string[]): Promise<void> {
  const doctors = await getDoctors();
  const idx = doctors.findIndex(d => d.id === doctorId);
  if (idx !== -1) {
    doctors[idx].availableSlots = slots;
    localStorage.setItem("mock_doctors", JSON.stringify(doctors));
  }
}

export async function updateDoctorStatus(doctorId: string, status: 'online' | 'offline'): Promise<void> {
  const doctors = await getDoctors();
  const idx = doctors.findIndex(d => d.id === doctorId);
  if (idx !== -1) {
    doctors[idx].status = status;
    localStorage.setItem("mock_doctors", JSON.stringify(doctors));
  }
}
