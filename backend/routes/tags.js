import express from 'express';
import { db } from '../server.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { categoryId } = req.query;
        let query = 'SELECT * FROM tags';
        let params = [];
        
        if (categoryId) {
            query += ' WHERE category_id = $1 ORDER BY name';
            params.push(categoryId);
        } else {
            query += ' ORDER BY name';
        }
        
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching tags:', err);
        res.status(500).json({ error: err.message });
    }
});

router.post('/:id/tags', async (req, res) => {
    try {
        const { id } = req.params;
        const { tagIds } = req.body;
        
        await db.query('DELETE FROM listing_tags WHERE listing_id = $1', [id]);
        
        for (const tagId of tagIds) {
            await db.query(
                'INSERT INTO listing_tags (listing_id, tag_id) VALUES ($1, $2)',
                [id, tagId]
            );
        }
        
        res.json({ message: 'Tags updated' });
    } catch (err) {
        console.error('Error adding tags:', err);
        res.status(500).json({ error: err.message });
    }
});

router.get('/listing/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await db.query(`
            SELECT t.* FROM tags t
            JOIN listing_tags lt ON lt.tag_id = t.id
            WHERE lt.listing_id = $1
        `, [id]);
        
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching listing tags:', err);
        res.status(500).json({ error: err.message });
    }
});

export default router;