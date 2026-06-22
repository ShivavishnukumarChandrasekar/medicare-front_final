import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import PatientAppointmentPortal from "./pages/PatientAppointmentPortal";
import DoctorConsultationDesk from "./pages/DoctorConsultationDesk";
import ReceptionBillingUI from "./pages/ReceptionBillingUI";
import AdminAndAnalytics from "./pages/AdminAndAnalytics";
import ReportsAndDocumentsView from "./pages/ReportsAndDocumentsView";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import ContactAdmin from "./pages/ContactAdmin";
import { Role } from "./services";
import { ProtectedRoute } from "./components/ProtectedRoute";

import { Toaster } from 'react-hot-toast';

export default function App() {
  const isAuthed = !!localStorage.getItem("token");
  const role = localStorage.getItem("role") as Role | null;

  const getHomeRoute = () => {
    if (!isAuthed || !role) return "/login";
    if (role === "patient") return "/appointments";
    if (role === "doctor") return "/consultation";
    if (role === "reception") return "/reception-billing";
    return "/admin-analytics";
  };

  return (
    <Layout>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to={getHomeRoute()} replace />} />

        <Route path="/login" element={
          isAuthed && role ? <Navigate to={getHomeRoute()} replace /> : <Login />
        } />

        <Route path="/contact-admin" element={<ContactAdmin />} />

        <Route path="/reset" element={<ResetPassword />} />

        <Route path="/appointments" element={
          <ProtectedRoute allowedRoles={["patient"]}>
            <PatientAppointmentPortal />
          </ProtectedRoute>
        } />

        <Route path="/consultation" element={
          <ProtectedRoute allowedRoles={["doctor"]}>
            <DoctorConsultationDesk />
          </ProtectedRoute>
        } />

        <Route path="/reception-billing" element={
          <ProtectedRoute allowedRoles={["reception"]}>
            <ReceptionBillingUI />
          </ProtectedRoute>
        } />

        <Route path="/admin-analytics" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminAndAnalytics />
          </ProtectedRoute>
        } />

        <Route path="/reports-docs" element={
          <ProtectedRoute allowedRoles={["patient", "doctor", "admin"]}>
            <ReportsAndDocumentsView />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to={getHomeRoute()} replace />} />
      </Routes>
    </Layout>
  );
}
