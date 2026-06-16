CREATE DATABASE marketplace;

\c marketplace;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id INTEGER REFERENCES categories(id) ON DELETE CASCADE
);

CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE
);

CREATE TABLE listings (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    quantity INTEGER DEFAULT 1 CHECK (quantity >= 0),
    category_id INTEGER REFERENCES categories(id),
    seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'active',
    image_url TEXT,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE listing_tags (
    listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (listing_id, tag_id)
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
    buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    quantity INTEGER DEFAULT 1,
    total_price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'pending',
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_listings_category ON listings(category_id);
CREATE INDEX idx_listings_seller ON listings(seller_id);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_orders_seller ON orders(seller_id);
CREATE INDEX idx_tags_category ON tags(category_id);

INSERT INTO categories (name) VALUES
('Электроника'), ('Одежда'), ('Недвижимость'), ('Авто'), 
('Мебель'), ('Книги'), ('Спорт'), ('Игрушки');

INSERT INTO tags (name, category_id) VALUES 
('Смартфоны', 1), ('Ноутбуки', 1), ('Планшеты', 1), ('Наушники', 1),
('Мужская', 2), ('Женская', 2), ('Детская', 2), ('Обувь', 2),
('Квартиры', 3), ('Дома', 3), ('Комнаты', 3),
('Легковые', 4), ('Грузовые', 4), ('Мотоциклы', 4),
('Кухня', 5), ('Гостиная', 5), ('Спальня', 5),
('Художественная', 6), ('Учебная', 6), ('Детская', 6),
('Фитнес', 7), ('Велоспорт', 7), ('Командные игры', 7),
('Конструкторы', 8), ('Мягкие игрушки', 8), ('Настольные игры', 8);