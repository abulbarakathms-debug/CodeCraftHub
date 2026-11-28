# CodeCraftHub Learning Platform API

A simple REST API for tracking learning courses. Built with Node.js and Express, using JSON-file storage (no database or authentication).

## Features
- CRUD operations for courses
- JSON-file persistence in `courses.json`
- Validation for required fields, dates, and statuses
- Helpful error responses
- Optional statistics endpoint

## Course fields
- `id`: auto-generated integer
- `name`: required
- `description`: required
- `target_date`: required, `YYYY-MM-DD`
- `status`: `Not Started`, `In Progress`, or `Completed`
- `created_at`: generated timestamp

## Installation
```bash
npm install
```

## Run
```bash
npm start
```
The API runs at `http://localhost:5000`.

## Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/courses` | Add a course |
| GET | `/api/courses` | Get all courses |
| GET | `/api/courses/:id` | Get a course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |
| GET | `/api/courses/stats` | Course statistics |

## Example requests
Create:
```bash
curl -X POST http://localhost:5000/api/courses -H "Content-Type: application/json" -d '{"name":"Python Basics","description":"Learn Python fundamentals","target_date":"2027-12-31","status":"Not Started"}'
```
List:
```bash
curl http://localhost:5000/api/courses
```
Get by ID:
```bash
curl http://localhost:5000/api/courses/1
```
Update:
```bash
curl -X PUT http://localhost:5000/api/courses/1 -H "Content-Type: application/json" -d '{"status":"In Progress"}'
```
Delete:
```bash
curl -X DELETE http://localhost:5000/api/courses/1
```
Statistics:
```bash
curl http://localhost:5000/api/courses/stats
```

## Troubleshooting
- Ensure Node.js is installed.
- Run `npm install` if Express is missing.
- Port 5000 must be available.
- `courses.json` must contain valid JSON; the app creates it if missing.
- Send requests with `Content-Type: application/json` and valid JSON bodies.
