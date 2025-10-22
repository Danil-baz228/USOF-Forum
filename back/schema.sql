-- ===========================================
-- 🚀 USOF Forum — Повна структура бази даних
-- ===========================================

DROP DATABASE IF EXISTS usof;
CREATE DATABASE usof;
USE usof;

-- ==========================
-- 🧑 Таблица користувачів
-- ==========================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(100) UNIQUE NOT NULL,
    avatar VARCHAR(255),
    about_me TEXT DEFAULT NULL,
    rating INT DEFAULT 0,
    role ENUM('user','admin') DEFAULT 'user',
    hide_likes BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reset_token VARCHAR(255) DEFAULT NULL,
    reset_token_expires BIGINT DEFAULT NULL
);

-- ==========================
-- 🏷️ Таблиця категорій
-- ==========================
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT
);

-- ==========================
-- 📝 Таблиця постів
-- ==========================
CREATE TABLE posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    author_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    image VARCHAR(255) DEFAULT NULL,
    status ENUM('active','inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==========================
-- 🔗 Категорії постів
-- ==========================
CREATE TABLE post_categories (
    post_id INT,
    category_id INT,
    PRIMARY KEY(post_id, category_id),
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- ==========================
-- 💬 Коментарі
-- ==========================
CREATE TABLE comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    parent_id INT NULL,
    author_id INT NOT NULL,
    content TEXT NOT NULL,
    status ENUM('active','inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- ==========================
-- 👍 Лайки / дизлайки
-- ==========================
CREATE TABLE likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    author_id INT NOT NULL,
    post_id INT DEFAULT NULL,
    comment_id INT DEFAULT NULL,
    type ENUM('like','dislike') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- ==========================
-- ⭐ Вибране (Favorites)
-- ==========================
CREATE TABLE favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    post_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY (user_id, post_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- ==========================
-- 👥 Підписки на пости
-- ==========================
CREATE TABLE subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    post_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY (user_id, post_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- ==========================
-- 👤 Взаємні підписки користувачів
-- ==========================
CREATE TABLE follows (
  follower_id INT NOT NULL,
  following_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (follower_id, following_id),
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==========================
-- 🔔 Сповіщення (Notifications)
-- ==========================
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,             -- кому належить сповіщення
  type VARCHAR(50) NOT NULL,        -- тип: post_like, comment_like, comment_reply, follow, system, etc.
  message VARCHAR(255),
  link VARCHAR(255),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
ALTER TABLE users ADD COLUMN is_blocked BOOLEAN DEFAULT FALSE;


CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);
ALTER TABLE messages 
ADD COLUMN type ENUM('text', 'image', 'sticker') DEFAULT 'text',
ADD COLUMN image_url VARCHAR(255) DEFAULT NULL;

-- ==========================
-- 📚 Категорії за замовчуванням
-- ==========================
INSERT INTO categories (title, description) VALUES
  ('JavaScript', 'All about JavaScript language, frameworks, and tools.'),
  ('Python', 'Discussion of Python, libraries, and frameworks.'),
  ('C++', 'C++ questions, algorithms, and system programming.'),
  ('Java', 'Everything about Java, Spring, Android, and more.'),
  ('Web Development', 'HTML, CSS, frontend, and backend topics.'),
  ('Databases', 'MySQL, PostgreSQL, MongoDB, and other DBs.'),
  ('Linux', 'Linux, Bash scripting, and server administration.'),
  ('Algorithms', 'Problem solving, algorithms, and data structures.'),
  ('Frameworks', 'React, Vue, Angular, and other frameworks.'),
  ('General', 'Topics that do not fit into other categories.');


INSERT INTO users (login, password_hash, full_name, email, role)
VALUES (
  'admin',
  '$2b$10$8gM5Ww7ZFX9J1gZcT8SfGuvhZtqKpYVbLhOaL4JfxzF4zkdLZkvuC',  -- пароль: admin123
  'Forum Administrator',
  'admin@example.com',
  'admin'
);
