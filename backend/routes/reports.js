import express from 'express';
import { db } from '../server.js';
import { Parser } from 'json2csv';

const router = express.Router();

router.get('/top-listings', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        
        const result = await db.query(`
            SELECT l.id, l.title, l.price, l.views, l.created_at,
                   u.username as seller_name, c.name as category_name
            FROM listings l
            JOIN users u ON l.seller_id = u.id
            LEFT JOIN categories c ON l.category_id = c.id
            WHERE l.status = 'active'
            ORDER BY l.views DESC
            LIMIT $1
        `, [limit]);
        
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/sales-stats', async (req, res) => {
    try {
        const { period = 'month' } = req.query;
        
        let groupBy;
        if (period === 'day') groupBy = 'DATE(created_at)';
        else if (period === 'month') groupBy = 'DATE_TRUNC(\'month\', created_at)';
        else groupBy = 'DATE_TRUNC(\'year\', created_at)';
        
        const result = await db.query(`
            SELECT 
                ${groupBy} as period,
                COUNT(*) as orders_count,
                SUM(total_price) as total_revenue,
                AVG(total_price) as avg_order_value
            FROM orders
            WHERE status = 'completed'
            GROUP BY period
            ORDER BY period DESC
            LIMIT 12
        `);
        
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/export/csv', async (req, res) => {
    try {
        const { type = 'listings' } = req.query;
        
        let data;
        let filename;
        
        if (type === 'listings') {
            const result = await db.query(`
                SELECT l.id, l.title, l.price, l.views, l.status, l.created_at,
                       u.username as seller, c.name as category
                FROM listings l
                JOIN users u ON l.seller_id = u.id
                LEFT JOIN categories c ON l.category_id = c.id
                ORDER BY l.created_at DESC
            `);
            data = result.rows;
            filename = 'listings_export.csv';
        } else if (type === 'orders') {
            const result = await db.query(`
                SELECT o.id, o.total_price, o.status, o.created_at,
                       l.title as product, buyer.username as buyer, seller.username as seller
                FROM orders o
                JOIN listings l ON o.listing_id = l.id
                JOIN users buyer ON o.buyer_id = buyer.id
                JOIN users seller ON o.seller_id = seller.id
                ORDER BY o.created_at DESC
            `);
            data = result.rows;
            filename = 'orders_export.csv';
        } else {
            return res.status(400).json({ error: 'Invalid export type' });
        }
        
        const parser = new Parser();
        const csv = parser.parse(data);
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
        res.send(csv);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/category-stats', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT c.name as category, 
                   COUNT(l.id) as listings_count,
                   COALESCE(AVG(l.price), 0) as avg_price,
                   COALESCE(SUM(o.total_price), 0) as total_sales
            FROM categories c
            LEFT JOIN listings l ON l.category_id = c.id AND l.status = 'active'
            LEFT JOIN orders o ON o.listing_id = l.id AND o.status = 'completed'
            GROUP BY c.id, c.name
            ORDER BY listings_count DESC
        `);
        
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;