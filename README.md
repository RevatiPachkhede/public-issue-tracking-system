# Smart Public Issue Tracking System 🏙️

A modern, full-stack microservices application for reporting, classifying, and tracking public infrastructure issues using AI.

## Features ✨
- **Submit Issues**: Users can report public issues (potholes, garbage, lights) with geolocation and photos.
- **AI Classification**: Real-time classification of issues (category & severity) using a Python FastAPI service.
- **Admin Dashboard**: Glassmorphism UI dashboard to view, filter, and update issue statuses.
- **Live Map**: Real-time geographic visualization of all reported issues using Leaflet.
- **Real-Time Updates**: Status changes and new issues are pushed instantly via Socket.io.
- **Beautiful UI**: Built with React, Tailwind CSS, Framer Motion, and Lucide Icons.

## Tech Stack 🛠️
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: Node.js + Express.js + Socket.io + MongoDB
- **AI Service**: Python + FastAPI (Rule-based simple NLP for MVP)

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js (v16+)
- Python (3.9+)
- MongoDB Atlas URI or Local MongoDB running on `mongodb://localhost:27017`

### 1. Setup Backend (Node.js)
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Create a `.env` file in the `backend` folder (or copy `.env.example`):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/smart_issue_tracker
   ML_SERVICE_URL=http://localhost:8000
   ```
4. Start the backend server:
   ```bash
   npm run dev
   # OR
   node server.js
   ```

### 2. Setup AI Service (Python FastAPI)
1. Open a new terminal and navigate to the `ml-service` folder:
   ```bash
   cd ml-service
   ```
2. Create and activate a Virtual Environment:
   - **Windows**:
     ```bash
     python -m venv venv
     .\venv\Scripts\activate
     ```
   - **Mac/Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
   ```

### 3. Setup Frontend (React + Vite)
1. Open a third terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173`

---

## Folder Structure
```
root/
│
├── frontend/          # React + Vite UI
│   ├── src/           # Components, Pages, and Styles
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/           # Node.js + Express API
│   ├── models/        # Mongoose Schemas
│   ├── routes/        # API Endpoints
│   ├── server.js      # Main Server & Socket connection
│   └── package.json
│
└── ml-service/        # Python FastAPI AI Module
    ├── main.py        # Classification logic endpoints
    └── requirements.txt
```
