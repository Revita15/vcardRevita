import { useState } from "react";

// Main App Component with routing
export default function AuthApp() {
  const [currentPage, setCurrentPage] = useState("login"); // 'login', 'register', 'vendor-register', 'customer-register'

  const renderPage = () => {
    switch (currentPage) {
      case "login":
        return <LoginPage setCurrentPage={setCurrentPage} />;
      case "register":
        return <RegisterChoice setCurrentPage={setCurrentPage} />;
      case "vendor-register":
        return <VendorRegister setCurrentPage={setCurrentPage} />;
      case "customer-register":
        return <CustomerRegister setCurrentPage={setCurrentPage} />;
      default:
        return <LoginPage setCurrentPage={setCurrentPage} />;
    }
  };

  return <div>{renderPage()}</div>;
}

// Login Page
function LoginPage({ setCurrentPage }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [role,setRole ] = useState("");
  const [email,setEmail ] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("https://api.example.com/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("authToken", data.token);
      localStorage.setItem("userType", data.userType); // 'vendor' or 'customer'
      console.log("Login successful!", data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome arpit</h1>
          <p className="text-gray-600">Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Enter your username"
              required
            />
          </div>

           <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Enter your Email"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Enter your password"
              required
            />
          </div>
          <div>
            <label
              htmlFor="phonenumber"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              PhoneNumber
            </label>
            <input
              id="phoneNumber"
              type="number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="Enter your Phone Number"
              required
            />
          </div>
          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Account Type
            </label>

            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg 
               focus:ring-2 focus:ring-blue-500 focus:border-transparent 
               outline-none transition bg-white"
              required
            >
              <option value="" disabled>
                Select Account Type
              </option>
              <option value="vendor">Vendor</option>
              <option value="customer">Customer</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <button
              onClick={() => setCurrentPage("register")}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// Register Choice Page
function RegisterChoice({ setCurrentPage }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Join Us</h1>
          <p className="text-gray-600">Choose your account type</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Vendor Card */}
          <div
            onClick={() => setCurrentPage("vendor-register")}
            className="border-2 border-gray-200 rounded-xl p-6 hover:border-green-500 hover:shadow-lg transition cursor-pointer group"
          >
            <div className="text-center">
              <div className="text-5xl mb-4">🏪</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Vendor</h3>
              <p className="text-gray-600 mb-4">
                Sell your products and manage your business
              </p>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ Create product listings</li>
                <li>✓ Manage inventory</li>
                <li>✓ Track sales analytics</li>
                <li>✓ Handle orders</li>
              </ul>
              <button className="mt-6 w-full bg-green-500 text-white py-2 px-4 rounded-lg group-hover:bg-green-600 transition">
                Register as Vendor
              </button>
            </div>
          </div>

          {/* Customer Card */}
          <div
            onClick={() => setCurrentPage("customer-register")}
            className="border-2 border-gray-200 rounded-xl p-6 hover:border-teal-500 hover:shadow-lg transition cursor-pointer group"
          >
            <div className="text-center">
              <div className="text-5xl mb-4">🛍️</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Customer
              </h3>
              <p className="text-gray-600 mb-4">
                Shop from thousands of vendors
              </p>
              <ul className="text-sm text-gray-500 space-y-2 text-left">
                <li>✓ Browse products</li>
                <li>✓ Save favorites</li>
                <li>✓ Track orders</li>
                <li>✓ Write reviews</li>
              </ul>
              <button className="mt-6 w-full bg-teal-500 text-white py-2 px-4 rounded-lg group-hover:bg-teal-600 transition">
                Register as Customer
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <button
              onClick={() => setCurrentPage("login")}
              className="text-green-600 hover:text-green-700 font-semibold"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// Vendor Registration Page
function VendorRegister({ setCurrentPage }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        "https://api.example.com/auth/register/vendor",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            password: formData.password,
            userType: "vendor",
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setSuccess(true);
      setTimeout(() => setCurrentPage("login"), 2000);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Registration Successful!
          </h2>
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🏪</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Vendor Registration
          </h1>
          <p className="text-gray-600">Start selling on our platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              placeholder="Enter your phone number"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              placeholder="Create a password"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password *
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              placeholder="Confirm your password"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-teal-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-green-600 hover:to-teal-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Account..." : "Create Vendor Account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setCurrentPage("register")}
            className="text-sm text-green-600 hover:text-green-700"
          >
            ← Back to account type
          </button>
        </div>
      </div>
    </div>
  );
}

// Customer Registration Page
function CustomerRegister({ setCurrentPage }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        "https://api.example.com/auth/register/customer",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            password: formData.password,
            userType: "customer",
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setSuccess(true);
      setTimeout(() => setCurrentPage("login"), 2000);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Registration Successful!
          </h2>
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🛍️</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Customer Registration
          </h1>
          <p className="text-gray-600">Join our shopping community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
              placeholder="Enter your phone number"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
              placeholder="Create a password"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password *
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition"
              placeholder="Confirm your password"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-teal-600 hover:to-blue-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Account..." : "Create Customer Account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setCurrentPage("register")}
            className="text-sm text-teal-600 hover:text-teal-700"
          >
            ← Back to account type
          </button>
        </div>
      </div>
    </div>
  );
}



// -----------------------------------------------------------------------------------------------------------------
// import React, { useState } from "react";

// // Main Auth App Component
// export default function AuthApp() {
//   const [currentPage, setCurrentPage] = useState("login"); // login, register, vendor-register, customer-register

//   const renderPage = () => {
//     switch (currentPage) {
//       case "login":
//         return <LoginPage setCurrentPage={setCurrentPage} />;
//       case "register":
//         return <RegisterChoice setCurrentPage={setCurrentPage} />;
//       case "vendor-register":
//         return <VendorRegister setCurrentPage={setCurrentPage} />;
//       case "customer-register":
//         return <CustomerRegister setCurrentPage={setCurrentPage} />;
//       default:
//         return <LoginPage setCurrentPage={setCurrentPage} />;
//     }
//   };

//   return <div>{renderPage()}</div>;
// }

// // -------------------- LOGIN PAGE --------------------
// function LoginPage({ setCurrentPage }) {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [type, setType] = useState(""); // vendor/customer
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     try {
//       const response = await fetch("https://api.example.com/auth/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ username, password, phoneNumber, type }),
//       });

//       const data = await response.json();

//       if (!response.ok) throw new Error(data.message || "Login failed");

//       localStorage.setItem("authToken", data.token);
//       localStorage.setItem("userType", data.userType);

//       alert("Login successful! Redirecting...");
//       // Redirect logic here if needed
//     } catch (err) {
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
//         <div className="text-center mb-8">
//           <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome</h1>
//           <p className="text-gray-600">Sign in to your account</p>
//         </div>

//         <form onSubmit={handleLogin} className="space-y-6">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Username
//             </label>
//             <input
//               type="text"
//               value={username}
//               onChange={(e) => setUsername(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
//               placeholder="Enter your username"
//               required
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Password
//             </label>
//             <input
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
//               placeholder="Enter your password"
//               required
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Phone Number
//             </label>
//             <input
//               type="tel"
//               value={phoneNumber}
//               onChange={(e) => setPhoneNumber(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
//               placeholder="Enter your phone number"
//               required
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Account Type
//             </label>
//             <select
//               value={type}
//               onChange={(e) => setType(e.target.value)}
//               className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition bg-white"
//               required
//             >
//               <option value="" disabled>
//                 Select Account Type
//               </option>
//               <option value="vendor">Vendor</option>
//               <option value="customer">Customer</option>
//             </select>
//           </div>

//           {error && (
//             <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
//               {error}
//             </div>
//           )}

//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {loading ? "Signing in..." : "Sign In"}
//           </button>
//         </form>

//         <div className="mt-6 text-center">
//           <p className="text-sm text-gray-600">
//             Don't have an account?{" "}
//             <button
//               onClick={() => setCurrentPage("register")}
//               className="text-blue-600 hover:text-blue-700 font-semibold"
//             >
//               Sign up
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// // -------------------- REGISTER CHOICE --------------------
// function RegisterChoice({ setCurrentPage }) {
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl">
//         <div className="text-center mb-8">
//           <h1 className="text-3xl font-bold text-gray-800 mb-2">Join Us</h1>
//           <p className="text-gray-600">Choose your account type</p>
//         </div>

//         <div className="grid md:grid-cols-2 gap-6">
//           {/* Vendor */}
//           <div
//             onClick={() => setCurrentPage("vendor-register")}
//             className="border-2 border-gray-200 rounded-xl p-6 hover:border-green-500 hover:shadow-lg transition cursor-pointer text-center"
//           >
//             <div className="text-5xl mb-4">🏪</div>
//             <h3 className="text-2xl font-bold text-gray-800 mb-2">Vendor</h3>
//             <p className="text-gray-600 mb-4">
//               Sell your products and manage your business
//             </p>
//             <button className="mt-6 w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition">
//               Register as Vendor
//             </button>
//           </div>

//           {/* Customer */}
//           <div
//             onClick={() => setCurrentPage("customer-register")}
//             className="border-2 border-gray-200 rounded-xl p-6 hover:border-teal-500 hover:shadow-lg transition cursor-pointer text-center"
//           >
//             <div className="text-5xl mb-4">🛍️</div>
//             <h3 className="text-2xl font-bold text-gray-800 mb-2">Customer</h3>
//             <p className="text-gray-600 mb-4">Shop from thousands of vendors</p>
//             <button className="mt-6 w-full bg-teal-500 text-white py-2 px-4 rounded-lg hover:bg-teal-600 transition">
//               Register as Customer
//             </button>
//           </div>
//         </div>

//         <div className="mt-6 text-center">
//           <p className="text-sm text-gray-600">
//             Already have an account?{" "}
//             <button
//               onClick={() => setCurrentPage("login")}
//               className="text-green-600 hover:text-green-700 font-semibold"
//             >
//               Sign in
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }

// // -------------------- VENDOR REGISTER --------------------
// function VendorRegister({ setCurrentPage }) {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phoneNumber: "",
//     password: "",
//     confirmPassword: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     if (formData.password !== formData.confirmPassword) {
//       setError("Passwords do not match");
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await fetch(
//         "https://api.example.com/auth/register/vendor",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ ...formData, userType: "vendor" }),
//         }
//       );
//       const data = await response.json();

//       if (!response.ok) throw new Error(data.message || "Registration failed");

//       setSuccess(true);
//       setTimeout(() => setCurrentPage("login"), 2000);
//     } catch (err) {
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (success)
//     return (
//       <div className="min-h-screen flex items-center justify-center p-4">
//         <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
//           <div className="text-6xl mb-4">✅</div>
//           <h2 className="text-2xl font-bold text-gray-800 mb-2">
//             Registration Successful!
//           </h2>
//           <p className="text-gray-600">Redirecting to login...</p>
//         </div>
//       </div>
//     );

//   return (
//     <div className="min-h-screen flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
//         <h1 className="text-3xl font-bold mb-4 text-center">Vendor Registration</h1>
//         <form onSubmit={handleSubmit} className="space-y-5">
//           <InputField name="name" label="Name" value={formData.name} onChange={handleChange} />
//           <InputField name="email" label="Email" type="email" value={formData.email} onChange={handleChange} />
//           <InputField name="phoneNumber" label="Phone Number" value={formData.phoneNumber} onChange={handleChange} />
//           <InputField name="password" label="Password" type="password" value={formData.password} onChange={handleChange} />
//           <InputField name="confirmPassword" label="Confirm Password" type="password" value={formData.confirmPassword} onChange={handleChange} />

//           {error && <div className="text-red-600">{error}</div>}

//           <button
//             type="submit"
//             disabled={loading}
//             className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600"
//           >
//             {loading ? "Creating..." : "Create Vendor Account"}
//           </button>
//         </form>

//         <div className="mt-4 text-center">
//           <button onClick={() => setCurrentPage("register")} className="text-sm text-green-600 hover:text-green-700">
//             ← Back to account type
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // -------------------- CUSTOMER REGISTER --------------------
// function CustomerRegister({ setCurrentPage }) {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phoneNumber: "",
//     password: "",
//     confirmPassword: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);

//   const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");

//     if (formData.password !== formData.confirmPassword) {
//       setError("Passwords do not match");
//       setLoading(false);
//       return;
//     }

//     try {
//       const response = await fetch(
//         "https://api.example.com/auth/register/customer",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ ...formData, userType: "customer" }),
//         }
//       );

//       const data = await response.json();
//       if (!response.ok) throw new Error(data.message || "Registration failed");

//       setSuccess(true);
//       setTimeout(() => setCurrentPage("login"), 2000);
//     } catch (err) {
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (success)
//     return (
//       <div className="min-h-screen flex items-center justify-center p-4">
//         <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
//           <div className="text-6xl mb-4">✅</div>
//           <h2 className="text-2xl font-bold mb-2">Registration Successful!</h2>
//           <p>Redirecting to login...</p>
//         </div>
//       </div>
//     );

//   return (
//     <div className="min-h-screen flex items-center justify-center p-4">
//       <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
//         <h1 className="text-3xl font-bold mb-4 text-center">Customer Registration</h1>
//         <form onSubmit={handleSubmit} className="space-y-5">
//           <InputField name="name" label="Name" value={formData.name} onChange={handleChange} />
//           <InputField name="email" label="Email" type="email" value={formData.email} onChange={handleChange} />
//           <InputField name="phoneNumber" label="Phone Number" value={formData.phoneNumber} onChange={handleChange} />
//           <InputField name="password" label="Password" type="password" value={formData.password} onChange={handleChange} />
//           <InputField name="confirmPassword" label="Confirm Password" type="password" value={formData.confirmPassword} onChange={handleChange} />

//           {error && <div className="text-red-600">{error}</div>}

//           <button type="submit" disabled={loading} className="w-full bg-teal-500 text-white py-3 rounded-lg hover:bg-teal-600">
//             {loading ? "Creating..." : "Create Customer Account"}
//           </button>
//         </form>

//         <div className="mt-4 text-center">
//           <button onClick={() => setCurrentPage("register")} className="text-sm text-teal-600 hover:text-teal-700">
//             ← Back to account type
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // -------------------- INPUT COMPONENT --------------------
// function InputField({ name, label, type = "text", value, onChange }) {
//   return (
//     <div>
//       <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
//       <input
//         type={type}
//         name={name}
//         value={value}
//         onChange={onChange}
//         className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
//         placeholder={`Enter your ${label.toLowerCase()}`}
//         required
//       />
//     </div>
//   );
// }


