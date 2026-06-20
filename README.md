# CodeCraftHub Learning Management System

A simple REST API to track personal learning goals and courses.

## Overview
CodeCraftHub helps developers track courses they want to learn. Built with Node.js and Express, using JSON file storage (no database).

## Features
- Full CRUD operations for course management
- JSON file-based storage
- RESTful API design
- Stats endpoint for course breakdown by status

## Installation
```bash
npm install
```

## Running the application
```bash
npm start
```
API available at `http://localhost:5001`

## API Endpoints

**Add a course**
`POST /api/courses`
```json
{
  "name": "Python Basics",
  "description": "Learn Python fundamentals",
  "target_date": "2025-12-31",
  "status": "Not Started"
}
```

**Get all courses**
`GET /api/courses`

**Get a specific course**
`GET /api/courses/<id>`

**Update a course**
`PUT /api/courses/<id>`

**Delete a course**
`DELETE /api/courses/<id>`

**Get stats**
`GET /api/courses/stats`

## Troubleshooting
- "Cannot find module 'express'" → run `npm install`
- Port in use → change `PORT` in `app.js`