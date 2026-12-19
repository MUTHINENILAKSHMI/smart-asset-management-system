
from pydantic import BaseModel, EmailStr


class EmployeeCreate(BaseModel):
    name: str
    email: EmailStr
    department: str
    designation: str
    phone: str | None = None

class EmployeeUpdate(BaseModel):
    name: str
    email: EmailStr
    department: str
    designation: str
    phone: str | None = None
class AssetCreate(BaseModel):
    asset_name: str
    asset_type: str
    brand: str | None = None
    serial_number: str
    status: str = "Available"


class AssetUpdate(BaseModel):
    asset_name: str
    asset_type: str
    brand: str | None = None
    serial_number: str
    status: str
class AssetAssignmentCreate(BaseModel):
    employee_id: int
    asset_id: int


class AssetAssignmentUpdate(BaseModel):
    status: str
class MaintenanceCreate(BaseModel):
    asset_id: int
    issue_description: str


class MaintenanceUpdate(BaseModel):
    status: str

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "employee"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str