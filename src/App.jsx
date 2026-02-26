import React from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";

import VCardLandingPage from "./component/VCardLandingPage";
import LoginPage from "./component/LoginPage";
import Register from "./component/Register";
import Logout from "./component/Logout";
import Dashboard from "./component/Dashboards/Dashboard";
import CreateVCardForm from "./component/Dashboards/VendorForm/CreateVCardForm";


function App() {
  return (
    <>
     {/* {console.log(data.token)} */}
    <Routes>
      <Route path="/" element={<VCardLandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<Register />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/create-vcard" element={<CreateVCardForm />} />
    </Routes>
    </>
   

  );
}

export default App;
