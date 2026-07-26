-- EduCMS Seed Data
-- Run after schema.sql: psql -U postgres -d educms_db -f src/database/seed.sql

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password_hash, first_name, last_name, role, is_active, email_verified)
VALUES
   ('admin', 'admin@educms.com', '$2a$10$8K1p/a0dL3.R.Q4Vqkj1weJH.8H8j4LQ0Uq0QZ0X0X0X0X0X0X0X0', 'Admin', 'User', 'admin', true, true),
   ('editor', 'editor@educms.com', '$2a$10$8K1p/a0dL3.R.Q4Vqkj1weJH.8H8j4LQ0Uq0QZ0X0X0X0X0X0X0X0', 'Editor', 'User', 'editor', true, true),
   ('author', 'author@educms.com', '$2a$10$8K1p/a0dL3.R.Q4Vqkj1weJH.8H8j4LQ0Uq0QZ0X0X0X0X0X0X0X0', 'Author', 'User', 'author', true, true);

-- Insert default categories
INSERT INTO categories (name, slug, description, display_order)
VALUES
   ('Computer Science', 'computer-science', 'Articles about computer science topics', 1),
   ('Programming', 'programming', 'Programming tutorials and guides', 2),
   ('Web Development', 'web-development', 'Web development resources', 3),
   ('Data Science', 'data-science', 'Data science and analytics', 4),
   ('Artificial Intelligence', 'artificial-intelligence', 'AI and machine learning topics', 5);

-- Insert sample tags
INSERT INTO tags (name, slug)
VALUES
   ('JavaScript', 'javascript'),
   ('Python', 'python'),
   ('React', 'react'),
   ('Node.js', 'nodejs'),
   ('Machine Learning', 'machine-learning'),
   ('Tutorial', 'tutorial'),
   ('Beginner', 'beginner'),
   ('Advanced', 'advanced');

-- Insert sample posts
INSERT INTO posts (title, slug, content, excerpt, author_id, category_id, status, published_at, is_featured, reading_time)
VALUES
   (
       'Getting Started with React.js',
       'getting-started-with-react',
       '<h2>Introduction to React</h2><p>React is a popular JavaScript library for building user interfaces. It allows developers to create large web applications that can update and render efficiently in response to data changes.</p><p>React is component-based, meaning you build encapsulated components that manage their own state, then compose them to make complex UIs.</p>',
       'Learn the basics of React.js and start building modern web applications',
       1, 3, 'published', CURRENT_TIMESTAMP, true, 10
   ),
   (
       'Python for Data Science',
       'python-for-data-science',
       '<h2>Why Python?</h2><p>Python has become the go-to language for data science due to its simplicity and powerful libraries like NumPy, Pandas, and Scikit-learn.</p><p>Data scientists use Python for data cleaning, analysis, visualization, and machine learning.</p>',
       'Discover why Python is essential for data science work',
       1, 4, 'published', CURRENT_TIMESTAMP, false, 15
   );

-- Link posts with tags
INSERT INTO post_tags (post_id, tag_id)
VALUES
   (1, 1), (1, 3), (1, 6),
   (2, 2), (2, 5), (2, 6);
