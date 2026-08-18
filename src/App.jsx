import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Halaqas from "./pages/Halaqas";
import HalaqaDetail from "./pages/HalaqaDetail";
import Goals from "./pages/Goals";
import Profile from "./pages/Profile";
import PostDetail from "./pages/PostDetail";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/layout/Layout";
import InstallPrompt from "./components/common/InstallPrompt";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/home" element={<Home />} />
          <Route path="/halaqas" element={<Halaqas />} />
          <Route path="/halaqas/:id" element={<HalaqaDetail />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/posts/:id" element={<PostDetail />} />
        </Route>
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      <InstallPrompt />
    </BrowserRouter>
  );
}
