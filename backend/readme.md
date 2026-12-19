# Smart Asset Management System – Backend

## About the Project

The backend of the Smart Asset Management System handles application data, business logic, authentication, and communication between the frontend and the database.

It provides REST APIs using FastAPI and stores employee, asset, assignment, and maintenance information in MySQL. It also integrates Gemini AI to provide an AI-powered assistant.

## Features

- **User Authentication:** User registration and login using JWT authentication.
- **Employee Management:** Add, view, update, and delete employee records.
- **Asset Management:** Create, view, and manage company asset details.
- **Asset Assignments:** Assign assets to employees and process asset returns.
- **Maintenance Management:** Store and track maintenance records.
- **Dashboard APIs:** Provide summary information for the dashboard.
- **AI Assistant:** Integrate Gemini AI to answer questions using relevant database information.

## Technologies Used

- Python – Backend programming.
- FastAPI – Building REST APIs.
- MySQL – Database management.
- MySQL Connector/Python – Connecting Python with MySQL.
- JWT – User authentication.
- Google Gemini API – AI Assistant integration.
- Python-dotenv – Managing environment variables.
- Uvicorn – Running the FastAPI application.

## Project Structure

```text
Backend/
│
├── main.py
├── database.py
├── chatbot.py
├── auth.py
├── employees.py
├── assets.py
├── assignments.py
├── maintenance.py
├── dashboard.py
├── requirements.txt
├── .env
└── README.md
```

*Note: Update the file structure above if your actual backend filenames or folders are different.*

## Installation and Setup

### 1. Navigate to the Backend Folder

```bash
cd Backend
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

### 3. Activate the Virtual Environment

For Windows:

```bash
venv\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

Create a `.env` file in the backend folder and add your configuration:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=smart_asset_management

GEMINI_API_KEY=your_gemini_api_key
```

Replace the example values with your actual configuration. Never upload your `.env` file or API keys to GitHub.

### 6. Start the Backend Server

```bash
uvicorn main:app --reload
```

The backend server will run at:

`http://127.0.0.1:8000`

## API Documentation

FastAPI provides interactive API documentation.

- **Swagger UI:** http://127.0.0.1:8000/docs
- **ReDoc:** http://127.0.0.1:8000/redoc

You can use these pages to explore and test the available API endpoints.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | User login |
| GET | `/auth/me` | Get logged-in user details |
| GET | `/dashboard/` | Get dashboard information |
| GET | `/employees/` | Get employee records |
| POST | `/employees/` | Add an employee |
| PUT | `/employees/{id}` | Update employee details |
| DELETE | `/employees/{id}` | Delete an employee |
| GET | `/assets/` | Get asset records |
| POST | `/assets/` | Add an asset |
| POST | `/assignments/` | Assign an asset |
| PUT | `/assignments/{id}/return` | Return an assigned asset |
| GET | `/maintenance/` | Get maintenance records |
| POST | `/chat` | Send a question to the AI Assistant |

## Database

The application uses MySQL to store and manage:

- User information
- Employee details
- Asset information
- Asset assignment records
- Maintenance records

## Frontend Integration

The backend communicates with the React frontend through REST APIs.

Frontend URL:

`http://localhost:5173`

Backend URL:

`http://127.0.0.1:8000`

## Project Goal

The goal of this backend is to provide reliable APIs, manage application data, support secure authentication, and connect the frontend with the MySQL database and Gemini AI Assistant.

---

**Developed as part of the Smart Asset Management System project.**