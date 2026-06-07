import argparse
import sys
import getpass
from dotenv import load_dotenv

# Load environment variables (reads from .env)
load_dotenv()

try:
    from app.database import SessionLocal
    from app.models.user import User, UserRole
    from app.utils.security import hash_password
except ImportError:
    print("Error: Could not import app modules. Make sure you run this script from the 'backend' directory.")
    sys.exit(1)


def create_admin_user(name, email, password):
    db = SessionLocal()
    try:
        # Check if email already exists
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"Error: A user with email '{email}' already exists.")
            sys.exit(1)

        # Create admin user
        admin = User(
            name=name,
            email=email,
            password=hash_password(password),
            role=UserRole.admin
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print(f"Success: Admin user '{name}' ({email}) created successfully.")
    except Exception as e:
        print(f"Error: Failed to create admin user: {e}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Create an administrator account through the terminal.")
    parser.add_argument("--name", help="Full name of the admin user")
    parser.add_argument("--email", help="Email address of the admin user")
    parser.add_argument("--password", help="Password of the admin user")

    args = parser.parse_args()

    name = args.name
    email = args.email
    password = args.password

    # Interactive prompt if parameters are not passed as flags
    if not email:
        email = input("Username (Email): ").strip()
    if not name:
        name = input("Full Name: ").strip()
    if not password:
        while True:
            pwd1 = getpass.getpass("Password: ").strip()
            pwd2 = getpass.getpass("Password (again): ").strip()
            if pwd1 != pwd2:
                print("Error: Passwords do not match. Please try again.")
                continue
            if not pwd1:
                print("Error: Password cannot be empty.")
                continue
            password = pwd1
            break

    if not name or not email or not password:
        print("Error: Name, email, and password are all required.")
        sys.exit(1)

    create_admin_user(name, email, password)
