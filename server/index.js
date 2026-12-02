// Mindmesh API — Express on port 3001, data in server/data.db.
const express = require('express');
const cors = require('cors');
const { createSchema } = require('./db');

createSchema();

const app = express();
const PORT = process.env.PORT || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.use('/auth', require('./routes/auth'));
app.use('/notes', require('./routes/notes'));
app.use('/links', require('./routes/links'));
app.use('/graph', require('./routes/graph'));

app.use((req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Route not found.' });
});

// Last-resort error handler: bad JSON bodies and unexpected failures.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'invalid_input', message: 'Request body must be valid JSON.' });
  }
  console.error(err);
  res.status(500).json({ error: 'server_error', message: 'Something went wrong.' });
});

app.listen(PORT, () => {
  console.log(`Mindmesh API listening on http://localhost:${PORT}`);
});
