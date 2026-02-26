import React, { useEffect, useState } from "react";
import axios from "axios";

export default function UserTable({ type }) {
  const [users, setUsers] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchUsers();
  }, [type]);

  const fetchUsers = async () => {
    const url =
      type === "customers"
        ? "http://localhost:5000/api/customer/list"
        : "http://localhost:5000/api/vendor/list";

    const res = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`
      }
    });
    setUsers(res.data.customers || res.data.vendors || []);
  };

  /* ---------------- EDIT HANDLERS ---------------- */
  const startEdit = (user) => {
    setEditId(user._id);
    setEditData({
      name: user.name,
      email: user.email,
      contact: user.contact || "",
      role: user.role || "customer",
      password: "",
    });
  };

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const saveEdit = async (id) => {
    await axios.put(`http://localhost:5000/api/auth/admin/users/${id}`, editData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`
      }
    });
    setEditId(null);
    fetchUsers();
  };

  /* ---------------- ACTIONS ---------------- */
  const deleteUser = async (id) => {
    await axios.delete(`http://localhost:5000/api/auth/admin/users/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`
      }
    });
    fetchUsers();
  };

  const deactivateUser = async (id) => {
    await axios.patch(`http://localhost:5000/api/auth/admin/users/${id}/toggle`, {}, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`
      }
    });
    fetchUsers();
  };

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Username</th>
            <th>Email</th>

            {/* {type === "customers" && <th>Contact</th>}
            {type === "customers" && <th>Role</th>}
            {type === "customers" && <th>Password</th>} */}

            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              {/* USERNAME */}
              <td>
                {editId === u._id ? (
                  <input
                    name="name"
                    value={editData.name}
                    onChange={handleEditChange}
                  />
                ) : (
                  u.name
                )}
              </td>

              {/* EMAIL */}
              <td>
                {editId === u._id ? (
                  <input
                    name="email"
                    value={editData.email}
                    onChange={handleEditChange}
                  />
                ) : (
                  u.email
                )}
              </td>

              {/* CUSTOMER-ONLY FIELDS */}
              {type === "customers" && (
                <td>
                  {editId === u._id ? (
                    <input
                      name="contact"
                      value={editData.contact}
                      onChange={handleEditChange}
                    />
                  ) : (
                    u.contact
                  )}
                </td>
              )}

              {type === "customers" && (
                <td>
                  {editId === u._id ? (
                    <select
                      name="role"
                      value={editData.role}
                      onChange={handleEditChange}
                    >
                      <option value="customer">Customer</option>
                      <option value="vendor">Vendor</option>
                    </select>
                  ) : (
                    u.role
                  )}
                </td>
              )}

              {type === "customers" && (
                <td>
                  {editId === u._id ? (
                    <input
                      type="password"
                      name="password"
                      placeholder="New password"
                      value={editData.password}
                      onChange={handleEditChange}
                    />
                  ) : (
                    "••••••"
                  )}
                </td>
              )}

              {/* STATUS */}
              <td className={u.active ? "active" : "inactive"}>
                {u.active ? "Active" : "Inactive"}
              </td>

              {/* ACTIONS */}
              <td>
                {editId === u._id ? (
                  <>
                    <button
                      className="btn-edit"
                      onClick={() => saveEdit(u._id)}
                    >
                      Save
                    </button>
                    <button
                      className="btn-warning"
                      onClick={() => setEditId(null)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn-edit"
                      onClick={() => startEdit(u)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-warning"
                      onClick={() => deactivateUser(u._id)}
                    >
                      {u.active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => deleteUser(u._id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
