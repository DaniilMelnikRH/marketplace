import express from 'express';
import { db } from '../server.js';
import multer from 'multer';
import fs from 'fs';
import csv from 'csv-parser';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/', async (req, res) => {
    try {
        const { category, minPrice, maxPrice, search, tagId, sellerId } = req.query;
        
        let query = `
            SELECT l.*, u.username as seller_name, c.name as category_name
            FROM listings l
            JOIN users u ON l.seller_id = u.id
            LEFT JOIN categories c ON l.category_id = c.id
            WHERE 1=1
        `;
        let params = [];
        let paramIndex = 1;

        if (sellerId) {
            query += ` AND l.seller_id = $${paramIndex++}`;
            params.push(sellerId);
        }
        if (category) {
            query += ` AND l.category_id = $${paramIndex++}`;
            params.push(category);
        }
        if (minPrice) {
            query += ` AND l.price >= $${paramIndex++}`;
            params.push(minPrice);
        }
        if (maxPrice) {
            query += ` AND l.price <= $${paramIndex++}`;
            params.push(maxPrice);
        }
        if (search) {
            query += ` AND (l.title ILIKE $${paramIndex++} OR l.description ILIKE $${paramIndex++})`;
            params.push(`%${search}%`, `%${search}%`);
        }
        if (tagId) {
            query += ` AND l.id IN (
                SELECT listing_id FROM listing_tags WHERE tag_id = $${paramIndex++}
            )`;
            params.push(tagId);
        }

        query += ` ORDER BY l.created_at DESC`;
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await db.query('UPDATE listings SET views = views + 1 WHERE id = $1', [id]);
        
        const result = await db.query(`
            SELECT l.*, u.username as seller_name, u.phone as seller_phone, c.name as category_name
            FROM listings l
            JOIN users u ON l.seller_id = u.id
            LEFT JOIN categories c ON l.category_id = c.id
            WHERE l.id = $1
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { title, description, price, category_id, seller_id, image_url, quantity } = req.body;
        
        const result = await db.query(`
            INSERT INTO listings (title, description, price, category_id, seller_id, image_url, status, quantity)
            VALUES ($1, $2, $3, $4, $5, $6, 'active', $7)
            RETURNING *
        `, [title, description || '', price, category_id || null, seller_id, image_url || null, quantity || 1]);
        
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, price, category_id, status, image_url, quantity } = req.body;
        
        const result = await db.query(`
            UPDATE listings 
            SET title = $1, description = $2, price = $3, category_id = $4, status = $5, image_url = $6, quantity = $7, updated_at = CURRENT_TIMESTAMP
            WHERE id = $8
            RETURNING *
        `, [title, description, price, category_id, status, image_url, quantity, id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await db.query('DELETE FROM listing_tags WHERE listing_id = $1', [id]);
        
        const result = await db.query('DELETE FROM listings WHERE id = $1 RETURNING id', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        
        res.json({ message: 'Listing deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/import/csv', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        const results = [];
        const filePath = req.file.path;
        
        await new Promise((resolve, reject) => {
            fs.createReadStream(filePath)
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', resolve)
                .on('error', reject);
        });
        
        const inserted = [];
        for (const row of results) {
            const { title, description, price, seller_id, category_id, quantity } = row;
            if (title && price) {
                const result = await db.query(`
                    INSERT INTO listings (title, description, price, seller_id, category_id, status, quantity)
                    VALUES ($1, $2, $3, $4, $5, 'active', $6)
                    RETURNING id, title
                `, [title, description || '', parseFloat(price), seller_id || 1, category_id || null, quantity || 1]);
                inserted.push(result.rows[0]);
            }
        }
        
        fs.unlinkSync(filePath);
        
        res.json({ message: `Imported ${inserted.length} listings`, listings: inserted });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

export default router;