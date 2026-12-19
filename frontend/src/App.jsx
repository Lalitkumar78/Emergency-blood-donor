import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DonorRegister from "./pages/DonorRegister";
import Dashboard from "./pages/Dashboard";
import FindDonors from "./pages/FindDonors";
import SOS from "./pages/SOS";
import Notifications from "./pages/Notifications";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/become-donor" element={<ProtectedRoute><DonorRegister /></ProtectedRoute>} />
        <Route path="/find-donors" element={<ProtectedRoute><FindDonors /></ProtectedRoute>} />
        <Route path="/sos" element={<ProtectedRoute><SOS /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      </Routes>
      {user && <Chatbot />}
    </div>
  );
}
