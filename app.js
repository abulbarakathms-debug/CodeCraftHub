// CodeCraftHub - Learning Course Tracker API
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'courses.json');
const VALID_STATUSES = ['Not Started', 'In Progress', 'Completed'];

app.use(express.json());

try {
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');
} catch (error) {
  console.error('Could not initialize courses.json:', error.message);
}

function readCourses() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const data = JSON.parse(raw || '[]');
  if (!Array.isArray(data)) throw new Error('Data file must contain a JSON array.');
  return data;
}

function writeCourses(courses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2), 'utf8');
}

function handleFileError(res, error) {
  console.error(error);
  return res.status(500).json({ error: 'Unable to read or write course data.' });
}

// Statistics route is registered before the ID route.
app.get('/api/courses/stats', (req, res) => {
  try {
    const courses = readCourses();
    res.json({
      total: courses.length,
      by_status: {
        'Not Started': courses.filter(c => c.status === 'Not Started').length,
        'In Progress': courses.filter(c => c.status === 'In Progress').length,
        'Completed': courses.filter(c => c.status === 'Completed').length
      }
    });
  } catch (error) { handleFileError(res, error); }
});

app.get('/api/courses', (req, res) => {
  try { res.json(readCourses()); }
  catch (error) { handleFileError(res, error); }
});

app.get('/api/courses/:id', (req, res) => {
  try {
    const course = readCourses().find(c => c.id === Number(req.params.id));
    if (!course) return res.status(404).json({ error: 'Course not found.' });
    res.json(course);
  } catch (error) { handleFileError(res, error); }
});

app.post('/api/courses', (req, res) => {
  const { name, description, target_date, status } = req.body || {};
  if (!name || !description || !target_date || !status)
    return res.status(400).json({ error: 'name, description, target_date, and status are required.' });
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(target_date) || Number.isNaN(Date.parse(target_date)))
    return res.status(400).json({ error: 'target_date must be a valid date in YYYY-MM-DD format.' });
  if (!VALID_STATUSES.includes(status))
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}.` });

  try {
    const courses = readCourses();
    const newId = courses.reduce((max, course) => Math.max(max, Number(course.id) || 0), 0) + 1;
    const course = { id: newId, name: String(name).trim(), description: String(description).trim(), target_date, status, created_at: new Date().toISOString() };
    if (!course.name || !course.description) return res.status(400).json({ error: 'name and description cannot be blank.' });
    courses.push(course);
    writeCourses(courses);
    res.status(201).json(course);
  } catch (error) { handleFileError(res, error); }
});

app.put('/api/courses/:id', (req, res) => {
  const allowedFields = ['name', 'description', 'target_date', 'status'];
  const updates = req.body || {};
  if (!Object.keys(updates).length) return res.status(400).json({ error: 'Provide at least one field to update.' });
  if (Object.keys(updates).some(key => !allowedFields.includes(key)))
    return res.status(400).json({ error: 'Only name, description, target_date, and status can be updated.' });
  if (updates.status !== undefined && !VALID_STATUSES.includes(updates.status))
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}.` });
  if (updates.target_date !== undefined && (!/^\\d{4}-\\d{2}-\\d{2}$/.test(updates.target_date) || Number.isNaN(Date.parse(updates.target_date))))
    return res.status(400).json({ error: 'target_date must be a valid date in YYYY-MM-DD format.' });
  if (updates.name !== undefined && !String(updates.name).trim()) return res.status(400).json({ error: 'name cannot be blank.' });
  if (updates.description !== undefined && !String(updates.description).trim()) return res.status(400).json({ error: 'description cannot be blank.' });

  try {
    const courses = readCourses();
    const index = courses.findIndex(c => c.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Course not found.' });
    const normalized = { ...updates };
    if (normalized.name !== undefined) normalized.name = String(normalized.name).trim();
    if (normalized.description !== undefined) normalized.description = String(normalized.description).trim();
    courses[index] = { ...courses[index], ...normalized };
    writeCourses(courses);
    res.json(courses[index]);
  } catch (error) { handleFileError(res, error); }
});

app.delete('/api/courses/:id', (req, res) => {
  try {
    const courses = readCourses();
    const index = courses.findIndex(c => c.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Course not found.' });
    const [deleted] = courses.splice(index, 1);
    writeCourses(courses);
    res.json({ message: 'Course deleted successfully.', course: deleted });
  } catch (error) { handleFileError(res, error); }
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error)
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  next(error);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log('CodeCraftHub API is running.');
    console.log(`Data file: ${DATA_FILE}`);
    console.log(`API: http://localhost:${PORT}`);
  });
}

module.exports = app;
