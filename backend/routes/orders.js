import express from 'express';
import { db } from '../server.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { userId, role = 'buyer' } = req.query;
        
        let query = `
            SELECT o.*, 
                l.title as listing_title, l.price as listing_price,
                buyer.username as buyer_name, buyer.phone as buyer_phone,
                seller.username as seller_name
            FROM orders o
            JOIN listings l ON o.listing_id = l.id
            JOIN users buyer ON o.buyer_id = buyer.id
            JOIN users seller ON o.seller_id = seller.id
        `;
        
        if (role === 'buyer') {
            query += ` WHERE o.buyer_id = $1`;
        } else {
            query += ` WHERE o.seller_id = $1`;
        }
        
        query += ` ORDER BY o.created_at DESC`;
        
        const result = await db.query(query, [userId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { listing_id, buyer_id, seller_id, quantity, message } = req.body;
        
        const listing = await db.query('SELECT price, title, quantity FROM listings WHERE id = $1', [listing_id]);
        if (listing.rows.length === 0) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        
        const availableQuantity = listing.rows[0].quantity;
        const orderQuantity = quantity || 1;
        
        if (orderQuantity > availableQuantity) {
            return res.status(400).json({ error: `Доступно только ${availableQuantity} единиц товара` });
        }
        
        const total_price = listing.rows[0].price * orderQuantity;
        
        const result = await db.query(`
            INSERT INTO orders (listing_id, buyer_id, seller_id, quantity, total_price, message, status)
            VALUES ($1, $2, $3, $4, $5, $6, 'pending')
            RETURNING *
        `, [listing_id, buyer_id, seller_id, orderQuantity, total_price, message || null]);
        
        await db.query('UPDATE listings SET quantity = quantity - $1 WHERE id = $2', [orderQuantity, listing_id]);
        
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        const result = await db.query(`
            UPDATE orders 
            SET status = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `, [status, id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;