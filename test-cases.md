# CodeCraftHub API Test Cases

Use these requests to validate the API after starting it with `npm start`.

1. **List courses:** `GET /api/courses` — should return an array.
2. **Create:** POST a course with all required fields — should return 201.
3. **Missing fields:** POST without a required field — should return 400.
4. **Invalid status:** POST with an unsupported status — should return 400.
5. **Get by ID:** GET a valid ID — should return the course.
6. **Missing ID:** GET a nonexistent ID — should return 404.
7. **Update:** PUT a valid course with an allowed field — should return updated course.
8. **Invalid update:** PUT an invalid status — should return 400.
9. **Delete:** DELETE a valid ID — should return confirmation.
10. **Statistics:** GET `/api/courses/stats` — should return total and status counts.
