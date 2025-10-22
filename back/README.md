USOF Backend – dbazylevych-6171

---

Description
This repository contains the backend implementation for the USOF (University StackOverflow) project.  
It is a full-featured REST API for a Q&A-style platform similar to StackOverflow.  

The project includes:
- User registration, login, email confirmation, password reset.
- Role-based access control (admin/user).
- Posts, categories, comments.
- Likes/dislikes system.
- Favorites and subscriptions.
- Search functionality.
- Automatic user rating calculation.

---

Features
- Authentication with JWT  
- Role-based access (`admin`, `user`)  
- CRUD for users, posts, categories, comments  
- Likes/Dislikes** per post & comment  
- Favorites & Subscriptions  
- Search API  
- MySQL + Express.js with a clean service/repository architecture  

---

Installation

Clone the repository:

```bash
git clone ssh://git@git.green-lms.app:22022/challenge-370/dbazylevych-6171.git
cd dbazylevych-6171
Install dependencies:
npm install
Create a .env file:
DB_HOST=localhost
DB_PORT=3306
DB_USER=usof_user
DB_PASS=usof_pass
DB_NAME=usof
JWT_SECRET=supersecret
PORT=4000
Initialize the database:

mysql -u usof_user -pusof_pass usof < ./schema.sql
Start the server:

npm run dev
Usage
API is available at:

http://localhost:4000/api
Example endpoints:
POST /api/auth/register → User registration
POST /api/auth/login → User login
POST /api/posts → Create a new post
GET /api/posts → List posts

Repository Structure
dbazylevych-6171/
│── src/                
│── tests/              
│── schema.sql         
│── test.sh            
│── README.md          
│── package.json  



Author
Danil Bazylevych