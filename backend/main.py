
from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from database import get_db
from fastapi.middleware.cors import CORSMiddleware

from datetime import datetime, timezone

from database import get_db
import schemas
from pydantic import BaseModel, Field
from chatbot import get_chatbot_answer
from fastapi import HTTPException

from security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)


app = FastAPI(title="Smart Asset Management and Tracking System")

bearer_scheme = HTTPBearer()


# -----------------------------------
# AUTHENTICATION
# -----------------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials
    payload = decode_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    if payload.get("sub") is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid token data"
        )

    return payload


def require_admin(
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user


# -----------------------------------
# HOME
# -----------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Smart Asset Management System"
    }


# -----------------------------------
# USER REGISTRATION
# -----------------------------------

@app.post("/auth/register")
def register_user(
    user: schemas.UserCreate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM users WHERE email = %s",
            (user.email,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

        hashed_password = hash_password(user.password)

        cursor.execute(
            """
            INSERT INTO users
            (name, email, hashed_password, role)
            VALUES (%s, %s, %s, %s)
            """,
            (
                user.name,
                user.email,
                hashed_password,
                "employee"
            )
        )

        db.commit()

        return {
            "message": "User registered successfully",
            "user_id": cursor.lastrowid,
            "name": user.name,
            "email": user.email,
            "role": "employee"
        }

    finally:
        cursor.close()


# -----------------------------------
# USER LOGIN
# -----------------------------------

@app.post("/auth/login")
def login_user(
    user: schemas.UserLogin,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (user.email,)
        )

        existing_user = cursor.fetchone()

        if existing_user is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        if not verify_password(
            user.password,
            existing_user["hashed_password"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        access_token = create_access_token({
            "sub": str(existing_user["id"]),
            "role": existing_user["role"]
        })

        return {
            "message": "Login successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": existing_user["id"],
            "name": existing_user["name"],
            "role": existing_user["role"]
        }

    finally:
        cursor.close()


# -----------------------------------
# CURRENT LOGGED-IN USER
# -----------------------------------

@app.get("/auth/me")
def get_logged_in_user(
    current_user: dict = Depends(get_current_user)
):
    return {
        "message": "Authentication successful",
        "user_id": current_user["sub"],
        "role": current_user["role"]
    }



# -----------------------------------
# EMPLOYEE APIs
# -----------------------------------

@app.post("/employees/")
def create_employee(
    employee: schemas.EmployeeCreate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM employees WHERE email = %s",
            (employee.email,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="Employee email already exists"
            )

        cursor.execute(
            """
            INSERT INTO employees
            (name, email, department, designation, phone)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                employee.name,
                employee.email,
                employee.department,
                employee.designation,
                employee.phone
            )
        )

        db.commit()

        return {
            "message": "Employee created successfully",
            "employee_id": cursor.lastrowid
        }

    finally:
        cursor.close()


@app.get("/employees/")
def get_all_employees(db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM employees")
        return cursor.fetchall()

    finally:
        cursor.close()


@app.get("/employees/{employee_id}")
def get_employee_by_id(
    employee_id: int,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM employees WHERE id = %s",
            (employee_id,)
        )

        employee = cursor.fetchone()

        if employee is None:
            raise HTTPException(
                status_code=404,
                detail="Employee not found"
            )

        return employee

    finally:
        cursor.close()


@app.put("/employees/{employee_id}")
def update_employee(
    employee_id: int,
    employee_data: schemas.EmployeeUpdate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM employees WHERE id = %s",
            (employee_id,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Employee not found"
            )

        data = employee_data.model_dump(exclude_unset=True)

        allowed_fields = {
            "name", "email", "department", "designation", "phone"
        }

        data = {
            key: value
            for key, value in data.items()
            if key in allowed_fields
        }

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update"
            )

        columns = ", ".join(
            f"{key} = %s" for key in data
        )

        values = list(data.values())
        values.append(employee_id)

        cursor.execute(
            f"UPDATE employees SET {columns} WHERE id = %s",
            tuple(values)
        )

        db.commit()

        return {
            "message": "Employee updated successfully"
        }

    finally:
        cursor.close()


@app.delete("/employees/{employee_id}")
def delete_employee(
    employee_id: int,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM employees WHERE id = %s",
            (employee_id,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Employee not found"
            )

        cursor.execute(
            "DELETE FROM employees WHERE id = %s",
            (employee_id,)
        )

        db.commit()

        return {
            "message": "Employee deleted successfully"
        }

    finally:
        cursor.close()


# -----------------------------------
# ASSET APIs
# -----------------------------------


@app.post("/assets/")
def create_asset(
    asset: schemas.AssetCreate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM assets WHERE serial_number = %s",
            (asset.serial_number,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=400,
                detail="Asset serial number already exists"
            )

        cursor.execute(
            """
            INSERT INTO assets
            (asset_name, asset_type, brand, serial_number, status)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                asset.asset_name,
                asset.asset_type,
                asset.brand,
                asset.serial_number,
                "Available"
            )
        )

        db.commit()

        return {
            "message": "Asset added successfully",
            "asset_id": cursor.lastrowid
        }

    finally:
        cursor.close()


@app.get("/assets/")
def get_all_assets(db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM assets")
        return cursor.fetchall()

    finally:
        cursor.close()


@app.get("/assets/{asset_id}")
def get_asset_by_id(
    asset_id: int,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM assets WHERE id = %s",
            (asset_id,)
        )

        asset = cursor.fetchone()

        if asset is None:
            raise HTTPException(
                status_code=404,
                detail="Asset not found"
            )

        return asset

    finally:
        cursor.close()


@app.put("/assets/{asset_id}")
def update_asset(
    asset_id: int,
    asset_data: schemas.AssetUpdate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM assets WHERE id = %s",
            (asset_id,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Asset not found"
            )

        data = asset_data.model_dump(exclude_unset=True)

        allowed_fields = {
            "asset_name", "asset_type", "brand",
            "serial_number", "status"
        }

        data = {
            key: value
            for key, value in data.items()
            if key in allowed_fields
        }

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No fields provided for update"
            )

        columns = ", ".join(
            f"{key} = %s" for key in data
        )

        values = list(data.values())
        values.append(asset_id)

        cursor.execute(
            f"UPDATE assets SET {columns} WHERE id = %s",
            tuple(values)
        )

        db.commit()

        return {
            "message": "Asset updated successfully"
        }

    finally:
        cursor.close()


@app.delete("/assets/{asset_id}")
def delete_asset(
    asset_id: int,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM assets WHERE id = %s",
            (asset_id,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Asset not found"
            )

        cursor.execute(
            "DELETE FROM assets WHERE id = %s",
            (asset_id,)
        )

        db.commit()

        return {
            "message": "Asset deleted successfully"
        }

    finally:
        cursor.close()


# -----------------------------------
# ASSET ASSIGNMENT APIs
# -----------------------------------

@app.post("/assignments/")
def assign_asset(
    assignment: schemas.AssetAssignmentCreate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM employees WHERE id = %s",
            (assignment.employee_id,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Employee not found"
            )

        cursor.execute(
            "SELECT * FROM assets WHERE id = %s",
            (assignment.asset_id,)
        )

        asset = cursor.fetchone()

        if asset is None:
            raise HTTPException(
                status_code=404,
                detail="Asset not found"
            )

        if asset["status"] != "Available":
            raise HTTPException(
                status_code=400,
                detail="Asset is not available"
            )

        cursor.execute(
            """
            INSERT INTO asset_assignments
            (employee_id, asset_id, status)
            VALUES (%s, %s, %s)
            """,
            (
                assignment.employee_id,
                assignment.asset_id,
                "Assigned"
            )
        )

        assignment_id = cursor.lastrowid

        cursor.execute(
            """
            UPDATE assets
            SET status = %s
            WHERE id = %s
            """,
            ("Assigned", assignment.asset_id)
        )

        db.commit()

        return {
            "message": "Asset assigned successfully",
            "assignment_id": assignment_id
        }

    finally:
        cursor.close()


@app.get("/assignments/")
def get_all_assignments(db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM asset_assignments")
        return cursor.fetchall()

    finally:
        cursor.close()


@app.put("/assignments/{assignment_id}/return")
def return_asset(
    assignment_id: int,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT * FROM asset_assignments
            WHERE id = %s
            """,
            (assignment_id,)
        )

        assignment = cursor.fetchone()

        if assignment is None:
            raise HTTPException(
                status_code=404,
                detail="Assignment not found"
            )

        if assignment["status"] == "Returned":
            raise HTTPException(
                status_code=400,
                detail="Asset already returned"
            )

        cursor.execute(
            """
            UPDATE asset_assignments
            SET status = %s, returned_at = %s
            WHERE id = %s
            """,
            (
                "Returned",
                datetime.now(timezone.utc).replace(tzinfo=None),
                assignment_id
            )
        )

        cursor.execute(
            """
            UPDATE assets
            SET status = %s
            WHERE id = %s
            """,
            ("Available", assignment["asset_id"])
        )

        db.commit()

        return {
            "message": "Asset returned successfully",
            "assignment_id": assignment_id,
            "asset_status": "Available"
        }

    finally:
        cursor.close()


# -----------------------------------
# MAINTENANCE APIs
# -----------------------------------

@app.post("/maintenance/")
def create_maintenance(
    maintenance: schemas.MaintenanceCreate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id FROM assets WHERE id = %s",
            (maintenance.asset_id,)
        )

        if cursor.fetchone() is None:
            raise HTTPException(
                status_code=404,
                detail="Asset not found"
            )

        cursor.execute(
            """
            INSERT INTO maintenance
            (asset_id, issue_description, status)
            VALUES (%s, %s, %s)
            """,
            (
                maintenance.asset_id,
                maintenance.issue_description,
                "Pending"
            )
        )

        maintenance_id = cursor.lastrowid

        cursor.execute(
            """
            UPDATE assets
            SET status = %s
            WHERE id = %s
            """,
            ("Under Maintenance", maintenance.asset_id)
        )

        db.commit()

        return {
            "message": "Maintenance request created successfully",
            "maintenance_id": maintenance_id
        }

    finally:
        cursor.close()


@app.get("/maintenance/")
def get_all_maintenance(db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM maintenance")
        return cursor.fetchall()

    finally:
        cursor.close()


@app.put("/maintenance/{maintenance_id}")
def update_maintenance(
    maintenance_id: int,
    maintenance_data: schemas.MaintenanceUpdate,
    db=Depends(get_db)
):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM maintenance WHERE id = %s",
            (maintenance_id,)
        )

        maintenance = cursor.fetchone()

        if maintenance is None:
            raise HTTPException(
                status_code=404,
                detail="Maintenance record not found"
            )

        allowed_statuses = [
            "Pending", "In Progress", "Completed"
        ]

        if maintenance_data.status not in allowed_statuses:
            raise HTTPException(
                status_code=400,
                detail="Invalid maintenance status"
            )

        cursor.execute(
            """
            UPDATE maintenance
            SET status = %s
            WHERE id = %s
            """,
            (maintenance_data.status, maintenance_id)
        )

        if maintenance_data.status == "Completed":
            cursor.execute(
                """
                UPDATE assets
                SET status = %s
                WHERE id = %s
                """,
                ("Available", maintenance["asset_id"])
            )

        db.commit()

        return {
            "message": "Maintenance status updated successfully",
            "status": maintenance_data.status
        }

    finally:
        cursor.close()


# -----------------------------------
# DASHBOARD API
# -----------------------------------

@app.get("/dashboard/")
def get_dashboard(db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)

    try:
        cursor.execute(
            """
            SELECT
                COUNT(*) AS total_assets,
                SUM(status = 'Available') AS available_assets,
                SUM(status = 'Assigned') AS assigned_assets,
                SUM(status = 'Under Maintenance') AS maintenance_assets
            FROM assets
            """
        )

        asset_counts = cursor.fetchone()

        cursor.execute(
            "SELECT COUNT(*) AS total_employees FROM employees"
        )

        employee_count = cursor.fetchone()

        return {
            "total_assets": asset_counts["total_assets"],
            "available_assets": asset_counts["available_assets"] or 0,
            "assigned_assets": asset_counts["assigned_assets"] or 0,
            "maintenance_assets": asset_counts["maintenance_assets"] or 0,
            "total_employees": employee_count["total_employees"]
        }

    finally:
        cursor.close()



# ==============================
# CHATBOT API
# ==============================

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)


@app.post("/chat")
def chat_with_assistant(
    request: ChatRequest,
    db=Depends(get_db),
    current_user=Depends(get_current_user)
):
    try:
        answer = get_chatbot_answer(request.message, db)

        return {
            "answer": answer
        }

    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Chatbot error. Check the backend terminal."
        )
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

