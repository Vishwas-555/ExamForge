import { BrowserRouter, Routes, Route, Navigate } from "react-router"
import Login from "./pages/public/Login"
import Register from "./pages/public/Register"
import StudentDashboard from "./pages/student/StudentDashboard"
import ExamAttempt from "./pages/student/ExamAttempt"
import InstructorDashboard from "./pages/instructor/InstructorDashboard"
import AdminDashboard from "./pages/admin/AdminDashboard"
import { GoogleOAuthProvider } from "@react-oauth/google"

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
function App() {
  return (
    <GoogleOAuthProvider clientId={clientId}>
    <BrowserRouter>
      <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/attempt/:attemptId" element={<ExamAttempt />} />
        <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
    </GoogleOAuthProvider>
  )
}

export default App