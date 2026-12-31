
import { useState, useEffect, useCallback } from 'react';
import {
    taskList,
    createTask,
    updateTask,
    deleteTask
} from '../services/taskService';

const useTask = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH TASKS
    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await taskList();

            setTasks(response.tasks || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch tasks"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // FETCH WHEN COMPONENT MOUNTS
    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    // CREATE TASK
    const addTask = useCallback(async (dataTask) => {
        try {
            setError("");

            await createTask(dataTask);

            await fetchTasks();

            return true;
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to create task"
            );

            return false;
        }
    }, [fetchTasks]);

    // UPDATE TASK
    const editTask = useCallback(async (id, dataTask) => {
        try {
            setError("");

            await updateTask(id, dataTask);

            await fetchTasks();

            return true;
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update task"
            );

            return false;
        }
    }, [fetchTasks]);

    // DELETE TASK
    const removeTask = useCallback(async (id) => {
        try {
            setError("");

            await deleteTask(id);

            setTasks((prev) =>
                prev.filter((task) => task._id !== id)
            );

            return true;
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete task"
            );

            return false;
        }
    }, []);

    return {
        tasks,
        loading,
        error,
        fetchTasks,
        addTask,
        editTask,
        removeTask
    };
};

export default useTask;
