import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Mainpage from "../components/mainLayout/Mainpage";
import Globalroute from '../layouts/dashboard/DashboardLayout'
import Projectpage from "../layouts/project/Projectpage";
import Mytask from "../layouts/task/Mytask";
import Teampage from "../layouts/team/Teampage";
import Loginpage from "../components/auth/Loginpage";
import Registerpage from "../components/auth/Registerpage";
import ProtectedRoute from "../protect/ProtectedRoute";
import PublicRoute from "../protect/PublicRoute";
import Profilepage from "../components/auth/Profilepage";

function Global() {
  return (
    <Routes>
      {/* Public Route */}
      <Route element={<PublicRoute />}>
        <Route path="/sign-in" element={<Loginpage />} />
        <Route path="/create-account" element={<Registerpage />} />
      </Route>

      <Route element={<ProtectedRoute />}>

        <Route path="/" element={<Mainpage />}>
          <Route path="/" element={<Globalroute />} />
          <Route path="project" element={<Projectpage />} />
          <Route path="mytask" element={<Mytask />} />
          <Route path="teampage" element={<Teampage />} />
          <Route path="profile" element={<Profilepage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  );
}

export default Global;