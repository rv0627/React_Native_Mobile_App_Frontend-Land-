CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100) UNIQUE,
    password_hash VARCHAR(255),
    profile_image_url VARCHAR(255),
    provider ENUM('LOCAL', 'GOOGLE', 'FACEBOOK') DEFAULT 'LOCAL',
    provider_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE properties (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    property_type VARCHAR(50),
    description TEXT,
    price VARCHAR(50),
    location VARCHAR(255),
    area VARCHAR(50),
    bedrooms INT,
    bathrooms INT,
    image_url VARCHAR(255),
    latitude DOUBLE,
    longitude DOUBLE,
    owner_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE property_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    image_url VARCHAR(255) NOT NULL,
    property_id BIGINT NOT NULL,
    display_order INT DEFAULT 0,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

CREATE TABLE comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (receiver_id) REFERENCES users(id)
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    type VARCHAR(50),
    title VARCHAR(255),
    message VARCHAR(255) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    sender_id BIGINT,
    sender_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(100) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE favorites (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    property_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_property (user_id, property_id)
);

-- Insert sample users
INSERT INTO users (name, phone, email, password_hash) VALUES
('John Doe', '+1234567890', 'john@example.com', '$2a$10$example'),
('Jane Smith', '+0987654321', 'jane@example.com', '$2a$10$example'),
('Mike Johnson', '+1122334455', 'mike@example.com', '$2a$10$example');

-- Insert sample properties
INSERT INTO properties (name, property_type, description, price, location, area, bedrooms, bathrooms, owner_id) VALUES
('Beautiful House', 'house', 'A beautiful 3-bedroom house', '500000', 'New York', '2000 sqft', 3, 2, 1),
('Modern Apartment', 'apartment', 'Modern 2-bedroom apartment', '300000', 'Los Angeles', '1200 sqft', 2, 2, 2),
('Luxury Villa', 'villa', 'Luxury 4-bedroom villa', '800000', 'Miami', '3000 sqft', 4, 3, 3);

-- Insert sample messages
INSERT INTO messages (sender_id, receiver_id, text, created_at) VALUES
(1, 2, 'Hi Jane, I am interested in your apartment. Is it still available?', '2024-01-15 10:30:00'),
(2, 1, 'Yes, it is still available. Would you like to schedule a viewing?', '2024-01-15 10:35:00'),
(1, 2, 'That would be great! When are you available?', '2024-01-15 10:40:00'),
(2, 1, 'I am available tomorrow at 2 PM. Does that work for you?', '2024-01-15 10:45:00'),
(1, 3, 'Hi Mike, I saw your villa listing. It looks amazing!', '2024-01-15 11:00:00'),
(3, 1, 'Thank you! Yes, it is a beautiful property. Are you interested?', '2024-01-15 11:05:00');

-- Insert sample notifications
INSERT INTO notifications (user_id, type, title, message, is_read, sender_id, sender_name, created_at) VALUES
(2, 'MESSAGE', 'New Message', 'Hi Jane, I am interested in your apartment. Is it still available?', false, 1, 'John Doe', '2024-01-15 10:30:00'),
(1, 'MESSAGE', 'New Message', 'Yes, it is still available. Would you like to schedule a viewing?', false, 2, 'Jane Smith', '2024-01-15 10:35:00'),
(2, 'MESSAGE', 'New Message', 'That would be great! When are you available?', false, 1, 'John Doe', '2024-01-15 10:40:00'),
(1, 'MESSAGE', 'New Message', 'I am available tomorrow at 2 PM. Does that work for you?', false, 2, 'Jane Smith', '2024-01-15 10:45:00'),
(3, 'MESSAGE', 'New Message', 'Hi Mike, I saw your villa listing. It looks amazing!', false, 1, 'John Doe', '2024-01-15 11:00:00'),
(1, 'MESSAGE', 'New Message', 'Thank you! Yes, it is a beautiful property. Are you interested?', false, 3, 'Mike Johnson', '2024-01-15 11:05:00');

-- Insert sample favorites
INSERT INTO favorites (user_id, property_id, created_at) VALUES
(1, 2, '2024-01-15 12:00:00'),
(1, 3, '2024-01-15 12:05:00'),
(2, 1, '2024-01-15 12:10:00'),
(3, 1, '2024-01-15 12:15:00'),
(3, 2, '2024-01-15 12:20:00');
