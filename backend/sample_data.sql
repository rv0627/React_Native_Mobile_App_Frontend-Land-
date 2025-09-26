-- Sample data for testing the property application

-- Insert sample users
INSERT INTO users (name, phone, email, password_hash, provider) VALUES
('John Doe', '+94 71 234 5678', 'john.doe@example.com', 'hashed_password', 'LOCAL'),
('Jane Smith', '+94 77 345 6789', 'jane.smith@example.com', 'hashed_password', 'LOCAL'),
('Michael Johnson', '+94 76 456 7890', 'michael.johnson@example.com', 'hashed_password', 'LOCAL'),
('Sarah Wilson', '+94 75 567 8901', 'sarah.wilson@example.com', 'hashed_password', 'LOCAL');

-- Insert sample properties
INSERT INTO properties (name, property_type, description, price, location, area, bedrooms, bathrooms, image_url, owner_id) VALUES
('Luxury Apartment Downtown', 'apartment', 'Beautiful luxury apartment in the heart of downtown with modern amenities and stunning city views. Features high-end finishes, smart home technology, and 24/7 security.', '500000', 'Colombo 01, Sri Lanka', '1200 sq ft', 3, 2, '/uploads/apt1.jpg', 1),
('Modern Villa with Pool', 'villa', 'Stunning modern villa featuring 4 bedrooms, 3 bathrooms, and a beautiful swimming pool. Perfect for families with spacious living areas and a well-maintained garden.', '800000', 'Mount Lavinia, Sri Lanka', '2500 sq ft', 4, 3, '/uploads/house1.jpg', 1),
('Beachfront Land Plot', 'land', 'Prime beachfront land plot with direct access to the beach. Perfect for building your dream home with breathtaking ocean views and excellent investment potential.', '200000', 'Galle, Sri Lanka', '1 acre', NULL, NULL, '/uploads/land1.jpg', 2),
('Cozy Studio Room', 'room', 'Furnished studio room in a quiet neighborhood. Perfect for students or young professionals. Includes basic amenities and utilities.', '150000', 'Kandy, Sri Lanka', '400 sq ft', 1, 1, '/uploads/room1.jpg', 2),
('Family House with Garden', 'house', 'Spacious family house with a beautiful garden, 3 bedrooms, and 2 bathrooms. Great neighborhood with good schools nearby and easy access to public transport.', '600000', 'Nugegoda, Sri Lanka', '1800 sq ft', 3, 2, '/uploads/house2.jpg', 3),
('Commercial Land Plot', 'land', 'Large commercial land plot in a developing area. Great investment opportunity for business development with high growth potential.', '300000', 'Negombo, Sri Lanka', '2 acres', NULL, NULL, '/uploads/land2.jpg', 4),
('Penthouse Suite', 'apartment', 'Luxurious penthouse suite with panoramic city views. Features premium amenities, private terrace, and exclusive access to building facilities.', '1200000', 'Colombo 03, Sri Lanka', '2000 sq ft', 4, 3, '/uploads/apt2.jpg', 1),
('Countryside Villa', 'villa', 'Peaceful countryside villa surrounded by nature. Perfect for those seeking tranquility with modern comforts and beautiful landscaping.', '900000', 'Kandy, Sri Lanka', '3000 sq ft', 5, 4, '/uploads/house3.jpg', 3); 