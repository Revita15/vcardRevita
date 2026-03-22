// import { useState } from "react";
// import { useNavigate } from "react-router-dom";

// export default function LoginPage() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [role, setRole] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const navigate = useNavigate();

//   const goHome = () => {
//     navigate("/");
//   };

//   const goRegister = () => {
//     navigate("/register");
//   };

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     try {
//       const response = await fetch("http://localhost:5000/api/auth/login", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           email,
//           password,
//           role, // sent only for backend validation
//         }),
//       });
      
//       const data = await response.json();

//       // console.log(data.token);
//       localStorage.setItem("token",data.token)

//       if (!response.ok) {
//         throw new Error(data.message || "Login failed");
//       }

//       // ✅ TRUST BACKEND ONLY
//       localStorage.setItem("authToken", data.token);
//       localStorage.setItem("role", data.user.role);
//       localStorage.setItem("username", data.user.username || data.user.name || "");
//       localStorage.setItem("email", data.user.email || "");
//       localStorage.setItem("user", JSON.stringify({
//         username: data.user.username || data.user.name,
//         email: data.user.email,
//         role: data.user.role,
//         _id: data.user._id
//       }));
//       //  console.log(data);
//       //  console.log(localStorage.role);

//       navigate("/dashboard");
//     } catch (err) {
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
//         <div className="text-center mb-8">
//           <h1 className="text-3xl font-bold text-gray-800 mb-2">
//             Welcome To VCard
//           </h1>
//           <p className="text-gray-600">Sign in to your account</p>
//         </div>

//         <form onSubmit={handleLogin} className="space-y-6">
//           {/* ROLE */}
//           <select
//             value={role}
//             onChange={(e) => setRole(e.target.value)}
//             className="w-full px-4 py-3 border border-gray-300 rounded-lg
//               focus:ring-2 focus:ring-purple-500 outline-none"
//             required
//           >
//             <option value="" disabled>
//               Select Account Type
//             </option>
//             <option value="vendor">Vendor</option>
//             <option value="customer">Customer</option>
//             <option value="admin">Admin</option>
//           </select>

//           {/* EMAIL */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Email
//             </label>
//             <input
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg
//                 focus:ring-2 focus:ring-purple-500 outline-none"
//               placeholder="Enter your email"
//               required
//             />
//           </div>

//           {/* PASSWORD */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Password
//             </label>
//             <input
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg
//                 focus:ring-2 focus:ring-purple-500 outline-none"
//               placeholder="Enter your password"
//               required
//             />
//           </div>

//           {/* ERROR */}
//           {error && (
//             <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
//               {error}
//             </div>
//           )}

//           {/* BUTTON */}
//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-gradient-to-r from-purple-500 to-pink-500
//               text-white font-semibold py-3 rounded-lg
//               hover:from-purple-600 hover:to-pink-600
//               disabled:opacity-50"
//           >
//             {loading ? "Signing in..." : "Sign In"}
//           </button>
//         </form>

//         <div className="flex justify-between mt-4 text-sm">
//           <button
//             onClick={goHome}
//             className="text-purple-600 hover:text-purple-700"
//           >
//             ← Home
//           </button>

//           <button
//             onClick={goRegister}
//             className="text-purple-600 hover:text-purple-700 regbtn"
//           >
//             ← Register
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const goHome = () => {
    navigate("/");
  };

  const goRegister = () => {
    navigate("/register");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          role, // sent only for backend validation
        }),
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // ensure server returned a user object
      if (!data.user || !data.user.role) {
        throw new Error("Invalid server response: missing user role");
      }

      // validate that selected role matches the account role from server
      const selected = (role || "").toString().toLowerCase();
      const serverRole = (data.user.role || "").toString().toLowerCase();
      if (selected !== serverRole) {
        throw new Error(
          `Selected role "${role}" does not match account role "${data.user.role}"`
        );
      }

      // ✅ TRUST BACKEND ONLY - store token and user after validations
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("username", data.user.username || data.user.name || "");
      localStorage.setItem("email", data.user.email || "");
      localStorage.setItem("userId", data.user._id);
      localStorage.setItem(
        "user",
        JSON.stringify({
          username: data.user.username || data.user.name,
          email: data.user.email,
          role: data.user.role,
          _id: data.user._id,
        })
      );
      //  console.log(data);
      //  console.log(localStorage.role);
      console.log("userId:", localStorage.getItem("userId"))
      console.log("data.liked:", /* we need to see this */)

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome To VCard
          </h1>
          <p className="text-gray-600">Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {/* ROLE */}
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg
              focus:ring-2 focus:ring-purple-500 outline-none"
            required
          >
            <option value="" disabled>
              Select Account Type
            </option>
            <option value="vendor">Vendor</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg
                focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="Enter your email"
              required
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg
                focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="Enter your password"
              required
            />
          </div>

          {/* ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500
              text-white font-semibold py-3 rounded-lg
              hover:from-purple-600 hover:to-pink-600
              disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="flex justify-between mt-4 text-sm">
          <button
            onClick={goHome}
            className="text-purple-600 hover:text-purple-700"
          >
            ← Home
          </button>

          <button
            onClick={goRegister}
            className="text-purple-600 hover:text-purple-700 regbtn"
          >
            ← Register
          </button>
        </div>
      </div>
    </div>
  );
}
