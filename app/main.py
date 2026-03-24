import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import engine, Base
from app.routers import auth, reports, tokens, users, support

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Secure Medical Report Management System",
    description="API for Secure Centralized Medical Report Management",
    version="1.0.0"
)

frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://127.0.0.1:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_origin_regex=r"http(s)?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router)
app.include_router(reports.router)
app.include_router(tokens.router)
app.include_router(users.router)
app.include_router(support.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Secure Medical Report Management System API"}