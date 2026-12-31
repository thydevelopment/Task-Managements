# Task Manager

<p align="center">
  <b>A Full-Stack Project and Task Management System</b>
</p>

<p align="center">
  A web application for managing projects, assigning tasks, organizing team members, and tracking project progress.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5-black?logo=express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white" />
</p>

<p align="center">
  <a href="YOUR_LIVE_DEMO_URL">Live Demo</a> •
  <a href="YOUR_GITHUB_REPOSITORY_URL">GitHub Repository</a> •
  <a href="YOUR_YOUTUBE_VIDEO_URL">YouTube Demo</a>
</p>

---

## Overview

Task Manager is a full-stack web application designed to help teams organize projects and manage tasks efficiently.

The system provides role-based access for Project Managers and Team Members, allowing users to manage projects, assign tasks, track progress, and update their profiles.

## Live Demo

- **Website:** [Visit Task Manager](YOUR_LIVE_DEMO_URL)
- **GitHub:** [View Source Code](YOUR_GITHUB_REPOSITORY_URL)
- **YouTube:** [Watch Project Demo](YOUR_YOUTUBE_VIDEO_URL)

## Screenshots

### Dashboard

![Dashboard](./screenshots/dashboard.png)

### Project Management

![Project Management](./screenshots/project.png)

### Task Management

![Task Management](./screenshots/task.png)

### Team Management

![Team Management](./screenshots/team.png)

### User Profile

![User Profile](./screenshots/profile.png)

## Features

- User registration and login
- Role-based access for Project Managers and Team Members
- Project creation, update, deletion, and listing
- Task creation, update, deletion, and project assignment
- Task priority management (Low, Medium, High)
- Task status tracking (To Do, In Progress, Completed)
- Team member listing and removal
- Profile image upload
- Protected frontend routes
- HTTP-only authentication cookies
- Search and filter functionality
- Project and task management dashboard

## Tech Stack

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JWT authentication
- Zod validation
- Multer file uploads
- Helmet and CORS

### Frontend

- React 19
- Vite 8
- React Router
- Axios
- Tailwind CSS
- Material UI and Emotion
- Framer Motion

## Project Structure

```text
Final-Project/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middlewares/     # Authentication, authorization, validation, uploads
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API route definitions
│   │   ├── utils/           # Cookies and JWT utilities
│   │   └── validators/      # Zod request schemas
│   ├── uploads/
│   │   └── profiles/        # Uploaded profile images
│   ├── index.js
│   └── package.json
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/             # Axios configuration
│   │   ├── components/      # Shared and authentication components
│   │   ├── context/         # Authentication context
│   │   ├── hook/            # Custom hooks
│   │   ├── layouts/         # Dashboard, project, task, and team layouts
│   │   ├── protect/         # Protected and public routes
│   │   ├── routes/          # Application route configuration
│   │   └── services/        # API service functions
│   ├── index.html
│   └── package.json
│
├── screenshots/
│   ├── dashboard.png
│   ├── project.png
│   ├── task.png
│   ├── team.png
│   └── profile.png
│
├── .gitignore
└── README.md
```

## Prerequisites

Before running this project, make sure you have:

- Node.js 18 or newer
- npm
- MongoDB database

## Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Final-Project
```

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

## Environment Variables

Create a `.env` file inside the `backend` folder:

```env
PORT=3005
MONGO_URI=mongodb://127.0.0.1:27017/task-manager
JWT_SECRET=replace_with_a_secure_random_secret
JWT_EXPIRES_IN=1d
NODE_ENV=development
```

The frontend is currently configured for these local addresses:

- Backend: `http://localhost:3005`
- Frontend: `http://localhost:5173`

If needed, update the CORS origin in `backend/index.js` and the Axios base URL in `client/src/api/axios.js`.

## Running the Project

### Start Backend

```bash
cd backend
npm run dev
```

Backend server:

```text
http://localhost:3005
```

### Start Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## API Documentation

API Base URL:

```text
http://localhost:3005/api/V1
```

### Users

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/user/register` | Register a new user |
| POST | `/user/login` | Log in |
| POST | `/user/logout` | Log out |
| GET | `/user/profile` | Get the current profile |
| POST | `/user/profile` | Upload a profile image |
| GET | `/user/team-members` | List team members |
| DELETE | `/user/:id` | Delete a team member |

### Projects

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/project` | List projects |
| POST | `/project` | Create a project |
| PATCH | `/project/:id` | Update a project |
| DELETE | `/project/:id` | Delete a project |

### Tasks

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/task` | List tasks |
| POST | `/task` | Create a task |
| PATCH | `/task/:id` | Update a task |
| DELETE | `/task/:id` | Delete a task |
| GET | `/task/:projectId` | Get project members |

## Frontend Routes

| Route | Description |
| --- | --- |
| `/sign-in` | Sign-in page |
| `/create-account` | Registration page |
| `/` | Dashboard |
| `/project` | Project management |
| `/mytask` | Assigned tasks |
| `/teampage` | Team management |
| `/profile` | User profile |

## Available Commands

### Backend

```bash
npm run dev
```

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Security Notes

- Never commit `.env` or real credentials.
- Use a strong, unique `JWT_SECRET`.
- Keep `JWT_EXPIRES_IN` appropriate for the deployment environment.
- Configure CORS for trusted production frontend domains.
- Use HTTP-only cookies for authentication.
- Protect API routes with authentication and role-based authorization.

## Project Demo Video

<p align="center">
  <a href="https://youtu.be/6zfNVnykzqA">
    <img src="https://yt3.googleusercontent.com/IerxpU8r5Lv3LPcVcO_Cc7RuOEe5VEzCuyacmgYoy74M91LONiPXhX18_HHqk50xawkQ6Ygxcw=s160-c-k-c0x00ffffff-no-rj" width="700" alt="Task Manager Project Demo" />
  </a>
</p>

<p align="center">
  Click the image above to watch the project demonstration on YouTube.
</p>

## Author

**Sothy Rum**  
Full Stack Developer

- GitHub: [R-Sothy906](https://github.com/R-Sothy906)
- Telegram: [@Thy_devkh](https://t.me/Thy_devkh)

## License

This project was developed for educational purposes.