# Smart Asset Management System – Frontend

## About the Project

The Smart Asset Management System is a web application designed to make it easier to manage company employees, assets, assignments, and maintenance activities.

The frontend provides a simple and user-friendly interface where users can log in, view dashboard information, manage records, and interact with an AI Assistant.

## Features

- **Login & Registration:** Secure user authentication.
- **Dashboard:** View an overview of employees, assets, and management activities.
- **Employee Management:** Add, view, update, and delete employee details.
- **Asset Management:** Manage company assets and their information.
- **Asset Assignments:** Assign assets to employees and manage returns.
- **Maintenance Management:** Track asset maintenance activities.
- **AI Assistant:** Ask questions and get assistance through the integrated chatbot.

## Technologies Used

- React.js – Building the user interface.
- JavaScript – Application functionality.
- CSS – Styling and responsive layouts.
- Axios – Connecting with backend APIs.
- React Router – Navigation between pages.
- Lucide React – Icons.
- Vite – Development server and build tool.

## Project Structure

```text
SmartAsset/
│
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── index.html
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/MUTHINENILAKSHMI/smart-asset-management-system.git
```

### 2. Navigate to the Frontend Folder

```bash
cd smart-asset-management-system/Frontend/SmartAsset
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

The frontend application will be available at:

`http://localhost:5173`

## Backend Integration

The frontend communicates with the FastAPI backend using Axios.

Backend API URL:

`http://127.0.0.1:8000`

Make sure the backend server and MySQL database are running before using the application.

## Application Workflow

1. Register a new account or log in.
2. Access the dashboard.
3. Manage employee information.
4. Add and manage company assets.
5. Assign assets to employees.
6. Monitor maintenance activities.
7. Use the AI Assistant to get information about the system.

## Project Goal

The main goal of this project is to simplify asset management by bringing employee details, asset tracking, assignments, and maintenance information into one place through an easy-to-use web interface.

---

**Developed as part of the Smart Asset Management System project.**
