import { useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../contexts/UserContexts";
import axiosInstance from "../Utils/axiosInstance";
import { API_PATHS } from "../Utils/API";  // Make sure API_PATHS is correct

export const useUserAuth = () => {
  const { user, updateUser, clearUser } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) return; // already have user info

    const fetchUserInfo = async () => {
      try {
        const response = await axiosInstance.get(API_PATHS.DASHBOARD.AUTH.GET_USER_INFO);
        console.log("Full API response:", response.data);

        // Adjust this according to your API response structure!
        if (response.data?.user?.fullName) {
          updateUser({
            name: response.data.user.fullName,
            id: response.data.user.id,
          });
        } else {
          throw new Error("User info not found");
        }
      } catch (err) {
        console.error("Failed to fetch user info:", err);
        clearUser();
        navigate("/login");
      }
    };

    fetchUserInfo();
  }, [user, updateUser, clearUser, navigate]);
};
