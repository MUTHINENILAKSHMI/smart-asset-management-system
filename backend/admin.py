
from getpass import getpass

from database import SessionLocal
import models
from security import hash_password


db = SessionLocal()

try:
    name = input("Enter admin name: ").strip()
    email = input("Enter admin email: ").strip()
    password = getpass("Enter admin password: ")

    if not name or not email or not password:
        print("All fields are required.")

    elif db.query(models.User).filter(
        models.User.email == email
    ).first():
        print("This email already exists.")

    else:
        admin = models.User(
            name=name,
            email=email,
            hashed_password=hash_password(password),
            role="admin"
        )

        db.add(admin)
        db.commit()

        print("Admin account created successfully!")

finally:
    db.close()
