import api from "../api/axios";

// LOGIN
export const login = async (userData) => {
    const { data } = await api.post("/user/login", userData);
    return data;
};

// REGISTER
export const register = async (userData) => {
    const { data } = await api.post("/user/register", userData);
    return data;
};

// LOGOUT
export const logout = async () => {
    const { data } = await api.post("/user/logout");
    return data;
};

// GET PROFILE
export const getProfile = async () => {
    const { data } = await api.get("/user/profile");
    return data;
};

// GET TEAM MEMBERS
export const getTeamMembers = async () => {
    const { data } = await api.get("/user/team-members");
    return data;
};

// UPDATE TEAM MEMBER
export const updateMember = async (id, userData) => {
    const { data } = await api.patch(`/user/${id}`, userData);
    return data;
};

// DELETE TEAM MEMBER
export const deleteMember = async (id) => {
    const { data } = await api.delete(`/user/${id}`);
    return data;
};
 