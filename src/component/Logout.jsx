// Logout.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

 const Logout=()=> {
  const navigate = useNavigate();

  useEffect(() => {
    const logoutUser = async () => {
      try {
        const token = localStorage.getItem("authToken");

        await axios.post(
          "http://localhost:5000/api/auth/logout",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } catch (error) {
        console.error("Logout API error:", error);
      } finally {
        // Always clear frontend storage
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        localStorage.removeItem("role");

        navigate("/login");
      }
    };

    logoutUser();
  }, [navigate]);

  return <div>Logging out...</div>;
}
export default Logout;