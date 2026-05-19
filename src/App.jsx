import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";

const VCardLandingPage = lazy(() => import("./component/VCardLandingPage"));
const LoginPage        = lazy(() => import("./component/LoginPage"));
const Register         = lazy(() => import("./component/Register"));
const Logout           = lazy(() => import("./component/Logout"));
const Dashboard        = lazy(() => import("./component/Dashboards/Dashboard"));
const CreateVCardForm  = lazy(() => import("./component/Dashboards/VendorForm/CreateVCardForm"));
const Features        = lazy(() => import("./component/Pages/Features"));


function App() {
  return (
    <>
    {/* <Routes>
      <Route path="/" element={<VCardLandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<Register />} />
      <Route path="/logout" element={<Logout />} />
      margin: 0px 257px 0px 0px;
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/create-vcard" element={<CreateVCardForm />} />
    </Routes> */   
    }
  <Suspense fallback={null}>
    <>
      <Routes>
        <Route path="/" element={<VCardLandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<Register />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/create-vcard" element={<CreateVCardForm />} />
      <Route path="/features" element={<Features />} />
      </Routes>
    </>
  </Suspense>
    </>
   

  );
}

export default App;
