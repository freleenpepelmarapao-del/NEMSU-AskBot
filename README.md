# NEMSU AskBot

**AI-Powered Campus Chatbot and Student Concern Management System for NEMSU Cantilan**

NEMSU AskBot is a web-based system designed to help students get information about campus services and submit their concerns. It includes an AI-powered chatbot and an admin dashboard for managing submitted concerns.

## Features

- AI-powered campus chatbot
- Campus information and FAQ assistance
- Student concern submission form
- AI-generated concern summaries and categories
- Admin dashboard for viewing concerns
- Concern status management (Pending and Resolved)
- Delete submitted concerns

## Technologies Used

- Python
- FastAPI
- HTML
- CSS
- JavaScript
- SQLite
- Google Gemini API

## Installation Guide

### Requirements

Before installing, make sure you have:

- Python installed
- Git installed
- Internet connection
- A Google Gemini API key

### Step 1: Clone the Repository

Open PowerShell or a terminal and run:

```powershell
git clone https://github.com/freleenpepelmarapao-del/NEMSU-AskBot.git
```

Go inside the project folder:

```powershell
cd NEMSU-AskBot
```

### Step 2: Create a Virtual Environment

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

### Step 3: Install the Required Packages

```powershell
pip install -r requirements.txt
```

### Step 4: Set Up the Environment Variables

Create your `.env` file by copying the example:

```powershell
Copy-Item .env.example .env
```

Open `.env` and add your own Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
```

Save the file.

**Important:** Never share or upload your actual API key to GitHub.

### Step 5: Run the System

Start the FastAPI server:

```powershell
python -m uvicorn backend.main:app --reload
```

Wait until the server starts successfully.

### Step 6: Open the System

Open Google Chrome or another browser and visit:

**Student Homepage:**

http://127.0.0.1:8000/

**Admin Dashboard:**

http://127.0.0.1:8000/admin.html

**API Documentation:**

http://127.0.0.1:8000/docs

## Important Notes

- Keep the terminal running while using the system.
- The `.env` file must contain a valid Gemini API key for AI features.
- Each computer should have its own `.env` file.
- The SQLite database is stored locally on the computer.
- To stop the server, press `CTRL + C` in the terminal.

## Project Repository

GitHub: https://github.com/freleenpepelmarapao-del/NEMSU-AskBot

---

**NEMSU AskBot – Making Campus Information and Student Concerns Easier to Access.**