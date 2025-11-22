const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse');
const { stringify } = require('csv-stringify');

const upload = multer({ dest: path.join(__dirname, '../uploads') });

/**
 * Helper: map DB row -> product object
 */
function mapProduct(row) {
  return {
    id: row.id,
    name: row.name,
    unit: row.unit,
    category: row.category,
    brand: row.brand,
    stock: row.stock,
    status: row.status,
    image: row.image,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

/**
 * GET /api/products
 * Optional query params for future extension: page, limit, sort, etc.
 */
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM products ORDER BY id DESC';
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(mapProduct));
  });
});

/**
 * GET /api/products/search?name=abc
 */
router.get('/search', (req, res) => {
  const name = (req.query.name || '').toLowerCase();
  const sql =
    'SELECT * FROM products WHERE LOWER(name) LIKE ? ORDER BY id DESC';
  db.all(sql, [`%${name}%`], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(mapProduct));
  });
});

/**
 * POST /api/products
 * Create new product
 */
router.post('/', (req, res) => {
  const { name, unit, category, brand, stock, status, image } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'name is required' });
  }
  const stockNum = Number(stock ?? 0);
  if (Number.isNaN(stockNum) || stockNum < 0) {
    return res.status(400).json({ error: 'stock must be a number >= 0' });
  }

  db.get(
    'SELECT id FROM products WHERE LOWER(name) = ?',
    [name.toLowerCase()],
    (err, existing) => {
      if (err) return res.status(500).json({ error: err.message });
      if (existing)
        return res.status(400).json({ error: 'name must be unique' });

      const finalStatus =
        status || (stockNum > 0 ? 'In Stock' : 'Out of Stock');

      const sql =
        'INSERT INTO products (name, unit, category, brand, stock, status, image) VALUES (?,?,?,?,?,?,?)';
      const params = [
        name,
        unit || null,
        category || null,
        brand || null,
        stockNum,
        finalStatus,
        image || null
      ];

      db.run(sql, params, function (insertErr) {
        if (insertErr)
          return res.status(500).json({ error: insertErr.message });
        db.get(
          'SELECT * FROM products WHERE id = ?',
          [this.lastID],
          (getErr, row) => {
            if (getErr)
              return res.status(500).json({ error: getErr.message });
            res.status(201).json(mapProduct(row));
          }
        );
      });
    }
  );
});

/**
 * PUT /api/products/:id
 * Update product & create inventory log if stock changes
 */
router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, unit, category, brand, stock, status, image, changedBy } =
    req.body;

  if (!name) return res.status(400).json({ error: 'name is required' });

  const stockNum = Number(stock);
  if (Number.isNaN(stockNum) || stockNum < 0) {
    return res.status(400).json({ error: 'stock must be a number >= 0' });
  }

  db.get(
    'SELECT id FROM products WHERE name = ? AND id != ?',
    [name, id],
    (err, existing) => {
      if (err) return res.status(500).json({ error: err.message });
      if (existing)
        return res.status(400).json({ error: 'name must be unique' });

      db.get(
        'SELECT * FROM products WHERE id = ?',
        [id],
        (err2, current) => {
          if (err2) return res.status(500).json({ error: err2.message });
          if (!current)
            return res.status(404).json({ error: 'Product not found' });

          const oldStock = current.stock;
          const newStatus =
            status ||
            (stockNum > 0 ? 'In Stock' : 'Out of Stock');

          const sql = `
            UPDATE products
            SET name = ?, unit = ?, category = ?, brand = ?, stock = ?, status = ?, image = ?, updatedAt = datetime('now')
            WHERE id = ?
          `;
          const params = [
            name,
            unit || null,
            category || null,
            brand || null,
            stockNum,
            newStatus,
            image || null,
            id
          ];

          db.run(sql, params, function (updErr) {
            if (updErr)
              return res.status(500).json({ error: updErr.message });

            // Insert inventory log if stock changed
            if (Number(oldStock) !== stockNum) {
              db.run(
                'INSERT INTO inventory_logs (productId, oldStock, newStock, changedBy) VALUES (?,?,?,?)',
                [id, oldStock, stockNum, changedBy || 'admin']
              );
            }

            db.get(
              'SELECT * FROM products WHERE id = ?',
              [id],
              (getErr, updated) => {
                if (getErr)
                  return res.status(500).json({ error: getErr.message });
                res.json(mapProduct(updated));
              }
            );
          });
        }
      );
    }
  );
});

/**
 * DELETE /api/products/:id
 */
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  db.run(
    'DELETE FROM products WHERE id = ?',
    [id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ deleted: this.changes });
    }
  );
});

/**
 * GET /api/products/:id/history
 */
router.get('/:id/history', (req, res) => {
  const id = Number(req.params.id);
  db.all(
    'SELECT * FROM inventory_logs WHERE productId = ? ORDER BY timestamp DESC',
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

/**
 * POST /api/products/import
 * Multipart CSV upload
 */
router.post('/import', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'CSV file required' });

  const filePath = req.file.path;

  const addedNames = [];
  const skippedRows = [];
  const duplicates = [];

  const records = [];

  fs.createReadStream(filePath)
    .pipe(parse({ columns: true, trim: true }))
    .on('data', (row) => {
      records.push(row);
    })
    .on('end', () => {
      // Process sequentially to avoid SQLite concurrency confusion
      const processNext = (index) => {
        if (index >= records.length) {
          fs.unlink(filePath, () => {});
          return res.json({
            added: addedNames.length,
            skipped: skippedRows.length,
            duplicates
          });
        }

        const row = records[index];
        const name = row.name && row.name.trim();
        if (!name) {
          skippedRows.push(row);
          return processNext(index + 1);
        }

        db.get(
          'SELECT id FROM products WHERE LOWER(name) = ?',
          [name.toLowerCase()],
          (err, existing) => {
            if (err) {
              skippedRows.push(row);
              return processNext(index + 1);
            }

            if (existing) {
              duplicates.push({ name, existingId: existing.id });
              return processNext(index + 1);
            }

            const stockNum = Number(row.stock ?? 0);
            const finalStatus =
              row.status ||
              (stockNum > 0 ? 'In Stock' : 'Out of Stock');

            const sql =
              'INSERT INTO products (name, unit, category, brand, stock, status, image) VALUES (?,?,?,?,?,?,?)';
            const params = [
              name,
              row.unit || null,
              row.category || null,
              row.brand || null,
              Number.isNaN(stockNum) ? 0 : stockNum,
              finalStatus,
              row.image || null
            ];

            db.run(sql, params, function (insertErr) {
              if (!insertErr) addedNames.push(name);
              else skippedRows.push(row);
              processNext(index + 1);
            });
          }
        );
      };

      processNext(0);
    })
    .on('error', (err) => {
      fs.unlink(filePath, () => {});
      res.status(500).json({ error: err.message });
    });
});

/**
 * GET /api/products/export
 * Returns CSV of all products
 */
router.get('/export', (req, res) => {
  db.all('SELECT * FROM products', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const columns = [
      'id',
      'name',
      'unit',
      'category',
      'brand',
      'stock',
      'status',
      'image',
      'createdAt',
      'updatedAt'
    ];

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="products.csv"'
    );

    const stringifier = stringify({ header: true, columns });

    rows.forEach((row) => stringifier.write(row));
    stringifier.pipe(res);
    stringifier.end();
  });
});

module.exports = router;
