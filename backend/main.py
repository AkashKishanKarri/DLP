from fastapi import FastAPI, UploadFile, File, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import shutil
import os
from datetime import datetime

from face_recognition import get_average_embedding, recognize_faces
from firebase_config import db

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

templates = Jinja2Templates(directory="templates")

UPLOAD_FOLDER = "temp"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.get("/")
def home():
    return {"message": "Backend Running"}


@app.get("/enroll-camera", response_class=HTMLResponse)
def enroll_camera_page(request: Request):

    uid = request.query_params.get("uid")
    email = request.query_params.get("email")
    name = request.query_params.get("name")

    return templates.TemplateResponse(
        "enroll_camera.html",
        {
            "request": request,
            "uid": uid,
            "email": email,
            "name": name
        }
    )


@app.post("/enroll/")
@app.post("/enroll/")
async def enroll_member(
    uid: str,
    email: str,
    files: List[UploadFile] = File(...)
):
    image_paths = []

    for file in files:
        file_path = f"{UPLOAD_FOLDER}/{file.filename}"

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        image_paths.append(file_path)

    avg_embedding = get_average_embedding(image_paths)

    if avg_embedding is None:
        return {"error": "No valid faces detected"}

    db.collection("members").document(uid).set({
    "uid": uid,
    "email": email,
    "embedding": avg_embedding.tolist()
})

    return {"message": f"User enrolled successfully"}


@app.post("/recognize/")
async def recognize_attendance(file: UploadFile = File(...)):

    file_path = f"{UPLOAD_FOLDER}/{file.filename}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Fetch members
    members = db.collection("members").stream()

    known_embeddings = {}
    all_member_names = []

    for member in members:
        data = member.to_dict()
        known_embeddings[data["email"]] = data["embedding"]
        all_member_names.append(data["name"])

    recognized = recognize_faces(file_path, known_embeddings)

    absent = list(set(all_member_names) - set(recognized))

    attendance_record = {
        "date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "present": recognized,
        "absent": absent,
        "total_present": len(recognized)
    }

    return attendance_record


@app.get("/members")
def get_members():
    members = db.collection("members").stream()
    names = []

    for member in members:
        data = member.to_dict()
        names.append({
    "email": data["email"],
    "name": data["name"]
})

    return names


@app.get("/attendance/")
def get_attendance():

    records = db.collection("attendance").stream()
    data = []

    for record in records:
        data.append(record.to_dict())

    return data


@app.post("/attendance/save")
async def save_attendance(data: dict):

    members = db.collection("members").stream()
    all_members = [m.to_dict()["name"] for m in members]

    present = data["present"]
    absent = list(set(all_members) - set(present))

    record = {
        "event_name": data["event_name"],
        "event_date": datetime.now().strftime("%Y-%m-%d"),
        "present": present,
        "absent": absent,
        "timestamp": datetime.now()
    }

    db.collection("attendance").add(record)

    return {"message": "Attendance saved"}