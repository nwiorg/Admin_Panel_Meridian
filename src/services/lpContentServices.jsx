import axiosInstance from "../Interceptors/axiosInstance.jsx";
import Cookies from "js-cookie";

const headers = {
  Authorization: `Bearer ${Cookies.get("accessToken")}`,
  "Content-Type": "application/json",
};

// PUT /api/v1/lp-content/update
// Update or create a landing page's single content record.
// application/json: { lpGuid, content }
export const updateLpContent = async (payload) => {
  const response = await axiosInstance.put("lp-content/update", payload, { headers });
  return response.data;
};

// GET /api/v1/lp-content/get-by-lp/{lpGuid}
// Returns the single content record for a landing page.
export const fetchLpContentByLpGuid = async (lpGuid) => {
  try {
    const response = await axiosInstance.get(`lp-content/get-by-lp/${lpGuid}`, { headers });
    return response.data.result;
  } catch (error) {
    if (
      error.response?.status === 404 &&
      error.response?.data?.message === "Content does not exist"
    ) {
      return null;
    }
    throw error;
  }
};

// DELETE /api/v1/lp-content/delete/{Id}
export const deleteLpContent = async (id) => {
  const response = await axiosInstance.delete(`lp-content/delete/${id}`, { headers });
  return response.data;
};

