require('dotenv').config();
const fs = require('fs');
const path = require('path');
const app = require('./app');
const db = require('./db');

// Run migrations
const migrationsPath = path.join(__dirname, 'models', 'migrations.sql');
const migrations = fs.readFileSync(migrationsPath, 'utf8');

db.exec(migrations, (err) => {
  if (err) {
    console.error('Migration error:', err.message);
  } else {
    console.log('Database migrations complete');
  }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
