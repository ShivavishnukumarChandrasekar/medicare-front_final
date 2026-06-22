import { useState, useEffect } from "react";
import PatientLayout from "../components/PatientLayout";
import PatientDashboard from "../components/patient/PatientDashboard";
import DoctorList from "../components/patient/DoctorList";
import AppointmentList from "../components/patient/AppointmentList";
import MedicalRecords from "../components/patient/MedicalRecords";
import PatientNotifications from "../components/patient/PatientNotifications";
import {
  getPatientProfile,
  getDoctors,
  getAppointments,
  getMedicalRecords,
  PatientProfile,
  Doctor,
  Appointment,
  MedicalRecord
} from "../services";

export default function PatientAppointmentPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("userId") || "u-patient"; // Get current user ID
      const [p, d, a, r] = await Promise.all([
        getPatientProfile(),
        getDoctors(),
        getAppointments(),
        getMedicalRecords()
      ]);
      setProfile(p);
      setDoctors(d);
      // Filter appointments and records for this patient
      setAppointments(a.filter(item => item.patientId === userId));
      setRecords(r.filter(item => item.patientId === userId));
    } catch (e) {
      console.error("Failed to load patient data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Cross-tab synchronization
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'mock_doctors' || e.key === 'mock_appointments') {
        fetchData();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [activeTab]); // Refresh when switching tabs or on storage change

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
        <p style={{ color: '#64748b' }}>Loading your portal...</p>
      </div>
    );
  }

  return (
    <PatientLayout profile={profile} activeTab={activeTab} onTabChange={setActiveTab}>
      <div style={{ position: 'fixed', top: '20px', right: '32px', zIndex: 100 }}>
        {profile && <PatientNotifications userId={localStorage.getItem("userId") || "u-patient"} />}
      </div>

      {activeTab === 'dashboard' && profile && (
        <>
          <PatientDashboard
            profile={profile}
            appointments={appointments}
            records={records}
            onQuickAction={setActiveTab}
          />
        </>
      )}

      {activeTab === 'doctors' && (
        <DoctorList
          doctors={doctors}
          onBook={fetchData}
        />
      )}

      {activeTab === 'appointments' && (
        <AppointmentList
          appointments={appointments}
          doctors={doctors}
          onUpdate={fetchData}
        />
      )}

      {activeTab === 'records' && (
        <MedicalRecords
          records={records}
          onUpdate={fetchData}
        />
      )}
    </PatientLayout>
  );
}
