import api from "../api/axios";

// TASK LIST
export const taskList = async () => {
    const { data } = await api.get("/task");
    return data;
};

// GET MEMBERS BY PROJECT
export const getProjectMembers = async (projectId) => {
    const { data } = await api.get(`/task/${projectId}`);
    return data;
};

// CREATE TASK
export const createTask = async (dataTask) => {
    const { data } = await api.post("/task", dataTask);
    return data;
}

// UPDATE TASK
export const updateTask = async (id, dataTask) => {
    const { data } = await api.patch(`/task/${id.trim()}`, dataTask);
    return data;
}

// DELETE TASK
export const deleteTask = async (id) => {
    const { data } = await api.delete(`/task/${id.trim()}`);
    return data;
}
