# Task Management API

## Overview
This project is a simple Task Management backend built as part of a Junior Software Engineer technical assessment.

Due to limited time, I focused on backend fundamentals such as authentication, secure APIs, and data ownership.

## Tech Stack
- Node.js
- Express
- SQLite
- JWT Authentication

## Features
- User registration
- User login
- JWT-based authentication
- Protected routes
- CRUD operations for tasks
- Users can only access their own tasks

## How to Run the Project

1. Navigate to the backend folder:

2. Install dependencies:

3. Start the server:

## API Endpoints

### Authentication
- POST /register
- POST /login

### Tasks (Protected)
- POST /tasks
- GET /tasks
- PUT /tasks/:id
- DELETE /tasks/:id
