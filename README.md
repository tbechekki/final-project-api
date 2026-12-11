# 📝 Notes API

A RESTful API for organizing notes into folders, with JWT authentication, role-based access control, and interactive Swagger documentation. Built with **Node.js, Express, Prisma, and PostgreSQL**, and deployed on **Render**.

## ✨ Features

- **Authentication**: sign up and log in with bcrypt-hashed passwords; protected routes use JWT bearer tokens
- **Role-based access control**: regular users manage only their own data, while admins can view and manage everything
- **Folders and notes**: full CRUD for both, with each note belonging to a folder and folder names unique per user
- **Relational data model**: Prisma schema with cascading deletes (User → Folders → Notes)
- **API docs**: every endpoint documented with OpenAPI and served through Swagger UI
- **Deployment-ready**: `render.yaml` sets up the web service and a managed PostgreSQL database

## 🛠 Tech Stack

| Layer | Tools |
|---|---|
| Runtime / Framework | Node.js, Express |
| Database / ORM | PostgreSQL, Prisma |
| Auth | JSON Web Tokens, bcrypt |
| Docs | Swagger UI (OpenAPI YAML) |
| Code quality | ESLint, Prettier |
| Hosting | Render |

## 🗂 Data Model

```
User ──< Folder ──< Note
```

- **User**: username, email, password hash, role (`user` or `admin`)
- **Folder**: name (unique per user), owned by a user
- **Note**: title, content, belongs to a user and a folder

## 🔌 API Endpoints

All routes are served under `/api`.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user | Public |
| POST | `/auth/login` | Log in and receive a JWT | Public |
| GET | `/users` | List all users | Admin |
| GET | `/users/:id` | Get a user | Owner or Admin |
| PUT | `/users/:id` | Update a user | Owner |
| DELETE | `/users/:id` | Delete a user | Owner or Admin |
| GET | `/folders` | List folders (own; admins see all) | Authenticated |
| POST | `/folders` | Create a folder | Authenticated |
| GET | `/folders/:id` | Get a folder with its notes | Owner or Admin |
| PUT | `/folders/:id` | Rename a folder | Owner |
| DELETE | `/folders/:id` | Delete a folder | Owner or Admin |
| GET | `/notes` | List notes (own; admins see all) | Authenticated |
| POST | `/notes` | Create a note | Authenticated |
| GET | `/notes/:id` | Get a note | Owner or Admin |
| PUT | `/notes/:id` | Update a note | Owner |
| DELETE | `/notes/:id` | Delete a note | Owner or Admin |

## 🚀 Running Locally

```bash
cd notes-api
npm install

# create a .env file with:
# DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/notes_db
# JWT_SECRET=your-secret

npx prisma migrate deploy
npm run seed
npm run dev
```

Then open the Swagger UI to explore and test the endpoints.

## 📁 Project Structure

```
notes-api/
├── prisma/            # schema, migrations, seed script
├── src/
│   ├── controllers/   # request handlers
│   ├── middleware/    # JWT auth and role checks
│   ├── routes/        # Express routers
│   ├── swagger.yaml   # OpenAPI spec
│   └── server.js      # app entry point
└── render.yaml        # Render deployment config
```

---

Built by [Taha Echekki](https://github.com/tbechekki)
