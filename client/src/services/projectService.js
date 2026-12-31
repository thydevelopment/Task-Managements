import api from "../api/axios";

// CREATE
export const createProject = async (dataProject) => {
    const { data } = await api.post("/project", dataProject);
    return data;
};

// GET ALL
export const getProjectList = async () => {
    const { data } = await api.get("/project");
    return data;
};

// UPDATE
export const updateProject = async (id, dataProject) => {
    const { data } = await api.patch(`/project/${id.trim()}`, dataProject);
    return data;
};

// DELETE
export const deleteProject = async (id) => {
    const { data } = await api.delete(`/project/${id.trim()}`);
    return data;
};

