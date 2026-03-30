import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv(override=True)

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./medical_reports_v4.db")

# Ensure relative SQLite paths always point to project root,
# independent of where uvicorn is launched from.
if SQLALCHEMY_DATABASE_URL.startswith("sqlite:///./"):
    project_root = Path(__file__).resolve().parent.parent
    sqlite_file = SQLALCHEMY_DATABASE_URL.replace("sqlite:///./", "", 1)
    SQLALCHEMY_DATABASE_URL = f"sqlite:///{(project_root / sqlite_file).as_posix()}"

engine_kwargs = {}
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(SQLALCHEMY_DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

print("USING DB:", SQLALCHEMY_DATABASE_URL)