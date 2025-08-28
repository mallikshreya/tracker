import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_PATHS, BASE_URL } from "../../Utils/API";

const Settings = () => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [fullName, setFullName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [imageTimestamp, setImageTimestamp] = useState(Date.now());
  const navigate = useNavigate();

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${BASE_URL}${API_PATHS.DASHBOARD.AUTH.GET_USER_INFO}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(res.data);
      setFullName(res.data.fullName);
      setImageTimestamp(Date.now()); // refresh photo
    } catch (error) {
      console.error("Failed to fetch user:", error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePhoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("fullName", fullName);
    if (profilePhoto) formData.append("profilePhoto", profilePhoto);

    try {
      await axios.put(
        `${BASE_URL}${API_PATHS.DASHBOARD.AUTH.UPDATE_USER}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setMessage("✅ Profile updated successfully.");
      setEditMode(false);
      setProfilePhoto(null);
      setPreview(null);
      await fetchUser(); // Refresh user
    } catch (err) {
      console.error("Update failed", err);
      setMessage("❌ Failed to update profile.");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMessage("❗ New passwords do not match.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${BASE_URL}/api/auth/change-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPasswordMessage("✅ Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Password change failed", err);
      setPasswordMessage("❌ Failed to change password. Check your current password.");
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto text-gray-800">
      <h1 className="text-4xl font-bold text-center mb-10 text-indigo-700">User Settings</h1>

      {!user ? (
        <p className="text-center text-gray-500">Loading user info...</p>
      ) : (
        <div className="bg-white shadow-xl rounded-lg p-6 space-y-12">

          {/* Profile Section */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">Profile Information</h2>
            {message && <p className="text-green-600 mb-4">{message}</p>}

            {editMode ? (
              <form onSubmit={handleUpdate} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium">Full Name</label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 p-2 rounded mt-1"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium">Profile Photo</label>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} />
                  {preview && (
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-24 h-24 rounded-full mt-3 border"
                    />
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="text-gray-600 underline"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-start gap-6 flex-wrap">
                {user.profilePhoto && (
                  <img
                    src={`${BASE_URL}${API_PATHS.DASHBOARD.AUTH.GET_PROFILE_PHOTO}?t=${imageTimestamp}`}
                    alt="Profile"
                    className="w-24 h-24 rounded-full border"
                  />
                )}
                <div className="space-y-2">
                  <p className="text-lg">
                    <strong>Full Name:</strong> {user.fullName || "Not Provided"}
                  </p>
                  <p className="text-lg">
                    <strong>Email:</strong> {user.email || "Not Provided"}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-4">
                    <button
                      onClick={() => setEditMode(true)}
                      className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                    >
                      Edit Profile
                    </button>
                    <a
                      href="/profile"
                      className="text-indigo-600 underline hover:text-indigo-800 self-center"
                    >
                      View Public Profile
                    </a>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Password Section */}
          <section>
            <h2 className="text-2xl font-semibold mb-6">Change Password</h2>
            <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
              <input
                type="password"
                placeholder="Current Password"
                className="w-full border p-2 rounded"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="New Password"
                className="w-full border p-2 rounded"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                className="w-full border p-2 rounded"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Change Password
              </button>
            </form>
            {passwordMessage && (
              <p className="text-sm mt-2 text-red-600">{passwordMessage}</p>
            )}
          </section>

          {/* Logout Section */}
          <div className="text-center">
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
