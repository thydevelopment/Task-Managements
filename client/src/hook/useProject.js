
import { useState, useEffect } from "react";
import { createProject, getProjectList, updateProject, deleteProject } from "../services/projectService";

const useProject = () => {
    const [project, setProject] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Project Data
    useEffect(() => {
        const fetchProject = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getProjectList();

                setProject(response.data || []);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to fetch projects"
                );
            } finally {
                await new Promise((resolve) =>
                    setTimeout(resolve, 800)
                );
                setLoading(false);
            }
        };

        fetchProject();
    }, []);

    // Create Project
    const addProject = async (projectData) => {
        try {
            setError("");

            const response = await createProject(projectData);

            if (response.success && response.project) {
                setProject((prevProjects) => [
                    ...prevProjects,
                    response.project
                ]);
            }

            return response;

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to create project"
            );

            throw error;
        }
    };

    // Update Project
    const editProject = async (id, formUpdate) => {
        try {
            setError("");

            const response = await updateProject(id, formUpdate);

            const updatedProject =
                response.project || response.data;

            if (updatedProject) {
                setProject((prevProjects) =>
                    prevProjects.map((item) =>
                        item._id === id ? updatedProject : item
                    )
                );
            }

            return response;

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update project"
            );

            throw error;
        }
    };

    // Delete Project
    const removeProject = async (id) => {
        try {
            setError("");

            await deleteProject(id);

            setProject((prevProjects) =>
                prevProjects.filter((item) => item._id !== id)
            );

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete project"
            );

            throw error;
        }
    };

    return {
        project,
        loading,
        error,
        addProject,
        editProject,
        removeProject
    };
};

export default useProject;
