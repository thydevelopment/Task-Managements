
import React, { useMemo } from "react";
import {
  FolderKanban,
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users,
  CalendarDays,
  TrendingUp
} from "lucide-react";

import { useAuth } from "../../hook/useAuth";
import useProject from "../../hook/useProject";
import useTask from "../../hook/useTask";
import Loadingpage from '../../components/ui/Loadingpage'

const DashboardLayout = () => {
  const { user } = useAuth();
  const { project, loading: projectLoading } = useProject();
  const { tasks, loading: taskLoading } = useTask();

  const isLoading = projectLoading || taskLoading;
 
  // TASK STATUS
  const taskStatus = useMemo(() => {
    return {
      todo: tasks.filter((task) => task.status === "To Do").length,
      inProgress: tasks.filter((task) => task.status === "In Progress").length,
      completed: tasks.filter((task) => task.status === "Completed").length
    };
  }, [tasks]);

  // TASK PRIORITY
  const taskPriority = useMemo(() => {
    return {
      low: tasks.filter((task) => task.priority === "Low").length,
      medium: tasks.filter((task) => task.priority === "Medium").length,
      high: tasks.filter((task) => task.priority === "High").length
    };
  }, [tasks]);

  // PROJECT STATUS
  const projectStatus = useMemo(() => {
    return {
      planning: project.filter((item) => item.status === "Planning").length,
      inProgress: project.filter((item) => item.status === "In Progress").length,
      completed: project.filter((item) => item.status === "Completed").length,
      onHold: project.filter((item) => item.status === "On Hold").length
    };
  }, [project]);

  // TASK COMPLETION
  const completionRate = tasks.length
    ? Math.round((taskStatus.completed / tasks.length) * 100)
    : 0;

  // RECENT TASKS
  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      })
      .slice(0, 5);
  }, [tasks]);

  // UPCOMING DEADLINES
  const upcomingTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return tasks
      .filter((task) => {
        if (!task.deadline || task.status === "Completed") return false;

        const deadline = new Date(task.deadline);
        deadline.setHours(0, 0, 0, 0);

        return deadline >= today;
      })
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5);
  }, [tasks]);

  const formatDate = (date) => {
    if (!date) return "No deadline";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";
      case "In Progress":
        return "bg-blue-100 text-blue-700";
      case "To Do":
        return "bg-yellow-100 text-yellow-700";
      case "Planning":
        return "bg-purple-100 text-purple-700";
      case "On Hold":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-700";
      case "Medium":
        return "bg-yellow-100 text-yellow-700";
      case "Low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const stats = [
    {
      title: "Total Projects",
      value: project.length,
      icon: FolderKanban,
      color: "bg-blue-50 text-blue-600"
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: ClipboardList,
      color: "bg-purple-50 text-purple-600"
    },
    {
      title: "Completed Tasks",
      value: taskStatus.completed,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600"
    },
    {
      title: "Pending Tasks",
      value: taskStatus.todo + taskStatus.inProgress,
      icon: Clock,
      color: "bg-orange-50 text-orange-600"
    }
  ];

  if (isLoading) {
    return <Loadingpage/>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* HEADER */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back, {user?.fullname || "User"}! Here's your project overview.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <CalendarDays size={18} />
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
          })}
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {item.title}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold text-gray-800">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ANALYSIS SECTION */}
      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* TASK STATUS */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">
                Task Status
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Overview of your task progress
              </p>
            </div>
            <TrendingUp className="text-indigo-600" size={22} />
          </div>

          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Overall Completion
              </span>
              <span className="font-semibold text-indigo-600">
                {completionRate}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          {[
            {
              label: "To Do",
              value: taskStatus.todo,
              color: "bg-yellow-500"
            },
            {
              label: "In Progress",
              value: taskStatus.inProgress,
              color: "bg-blue-500"
            },
            {
              label: "Completed",
              value: taskStatus.completed,
              color: "bg-green-500"
            }
          ].map((item) => (
            <div key={item.label} className="mb-4 last:mb-0">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-600">{item.label}</span>
                <span className="font-medium text-gray-800">
                  {item.value}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{
                    width: `${
                      tasks.length
                        ? (item.value / tasks.length) * 100
                        : 0
                    }%`
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* TASK PRIORITY */}
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-semibold text-gray-800">
              Task Priority
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Tasks grouped by priority level
            </p>
          </div>

          {[
            {
              label: "High Priority",
              value: taskPriority.high,
              color: "bg-red-500",
              text: "text-red-600"
            },
            {
              label: "Medium Priority",
              value: taskPriority.medium,
              color: "bg-yellow-500",
              text: "text-yellow-600"
            },
            {
              label: "Low Priority",
              value: taskPriority.low,
              color: "bg-green-500",
              text: "text-green-600"
            }
          ].map((item) => (
            <div
              key={item.label}
              className="mb-6 last:mb-0"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  {item.label}
                </span>
                <span className={`font-semibold ${item.text}`}>
                  {item.value} Tasks
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{
                    width: `${
                      tasks.length
                        ? (item.value / tasks.length) * 100
                        : 0
                    }%`
                  }}
                />
              </div>
            </div>
          ))}

          <div className="mt-6 rounded-lg bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <AlertCircle size={18} className="text-red-500" />
              <span>
                You have{" "}
                <strong className="text-red-600">
                  {taskPriority.high}
                </strong>{" "}
                high priority tasks.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PROJECT STATUS */}
      <div className="mb-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="font-semibold text-gray-800">
            Project Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Current status of all projects
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: "Planning",
              value: projectStatus.planning,
              color: "text-purple-600",
              bg: "bg-purple-50"
            },
            {
              label: "In Progress",
              value: projectStatus.inProgress,
              color: "text-blue-600",
              bg: "bg-blue-50"
            },
            {
              label: "Completed",
              value: projectStatus.completed,
              color: "text-green-600",
              bg: "bg-green-50"
            },
            {
              label: "On Hold",
              value: projectStatus.onHold,
              color: "text-orange-600",
              bg: "bg-orange-50"
            }
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-lg p-4 ${item.bg}`}
            >
              <p className={`text-sm font-medium ${item.color}`}>
                {item.label}
              </p>
              <h3 className={`mt-2 text-2xl font-bold ${item.color}`}>
                {item.value}
              </h3>
            </div>
          ))}
        </div>
      </div>

      {/* RECENT TASKS AND UPCOMING DEADLINES */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* RECENT TASKS */}
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-semibold text-gray-800">
              Recent Tasks
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Latest tasks in the system
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Task</th>
                  <th className="px-5 py-3 font-medium">Priority</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentTasks.length > 0 ? (
                  recentTasks.map((task) => (
                    <tr key={task._id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {task.project?.name ||
                            task.project?.fullname ||
                            "No project"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getPriorityStyle(task.priority)}`}>
                          {task.priority || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(task.status)}`}>
                          {task.status || "N/A"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-5 py-8 text-center text-gray-400">
                      No tasks available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* UPCOMING DEADLINES */}
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-semibold text-gray-800">
              Upcoming Deadlines
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Tasks that need your attention
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between gap-3 p-5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-800">
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {task.project?.name ||
                        task.project?.fullname ||
                        "No project"}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="flex items-center justify-end gap-1 text-xs text-orange-600">
                      <CalendarDays size={14} />
                      {formatDate(task.deadline)}
                    </div>
                    <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${getPriorityStyle(task.priority)}`}>
                      {task.priority || "N/A"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-sm text-gray-400">
                No upcoming deadlines
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default DashboardLayout;
