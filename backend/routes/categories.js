import express from 'express';
import { db } from '../server.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT id, name FROM categories ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error('Categories error:', err);
        res.status(500).json({ error: err.message });
    }
});

export default router;