import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 🔥 CREATE APP FIRST
app = FastAPI()

# 🔥 ADD CORS IMMEDIATELY (VERY IMPORTANT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5175",
        "http://127.0.0.1:5175"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔥 NOW IMPORT EVERYTHING (AFTER CORS)
from fastapi.staticfiles import StaticFiles
from app.database import engine, Base
from app.routers import auth, reports, tokens, users, support, notifications

# Create tables
Base.metadata.create_all(bind=engine)

# Static folder
if not os.path.exists("uploads"):
    os.makedirs("uploads")

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routers
app.include_router(auth.router)
app.include_router(reports.router)
app.include_router(tokens.router)
app.include_router(users.router)
app.include_router(support.router)
app.include_router(notifications.router)

@app.get("/")
def root():
    return {"message": "API working"}