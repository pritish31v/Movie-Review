# CineVault

A full-stack movie & show discovery and review web app. Browse trending titles from the [TVMaze API](https://www.google.com/search?q=https%3A%2F%2Fwww.tvmaze.com%2Fapi), hover any poster for quick details, filter by genre, and post, edit, or delete reviews persisted in MongoDB Atlas.

## Features

- **Show Discovery & Search** — Browse trending shows or search titles live via TVMaze.
- **Genre Filtering** — Dynamically filter displayed shows with genre pills.
- **Poster Hover Details** — Hover (or keyboard-focus) any card to reveal release year, runtime, genres, summary, and rating.
- **Show Detail Page** — Dedicated `movie.html` view with full poster, metadata badges, and synopsis.
- **Full Review CRUD** — Create, read, inline-edit, and delete reviews stored in MongoDB Atlas.
- **Royal Editorial Theme** — Solid warm palette (`#FFE8D6`, `#DDBEA9`, `#CB997E`, `#B7B7A4`, `#A5A58D`, `#6B705C`) paired with `Playfair Display` and `Inter`.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API)
- **Backend:** Node.js, Express, CORS, dotenv
- **Database:** MongoDB Atlas (`mongodb` driver)
- **External Data:** TVMaze Public API

## Project Structure

```text
Movie-Review/
├── CineVault/                  # Frontend
│   ├── index.html              # Browse, search & genre filter grid
│   ├── movie.html              # Show details & review page
│   ├── style.css               # Solid royal palette stylesheet
│   ├── script.js               # TVMaze fetching & hover cards
│   └── movie.js                # CRUD integration with backend API
└── review-backend/             # Backend REST API
    ├── index.js                # MongoDB connection & server startup
    ├── server.js               # Express app, CORS & routes
    ├── package.json            # Dependencies & start script
    ├── .env.example            # Environment variable template
    ├── .gitignore              # Excludes .env and node_modules/
    ├── api/
    │   ├── reviews.routs.js    # Express route definitions
    │   └── reviews.controller.js
    └── dao/
        └── reviewsDAO.js       # MongoDB queries (reviews database)
```

## API Endpoints

Base URL: `http://localhost:8000/api/v1/reviews`

| Method | Endpoint | Description | Body (JSON) |
| :--- | :--- | :--- | :--- |
| `GET` | `/movie/:id` | Get all reviews for a show | — |
| `POST` | `/new` | Create a new review | `{ "movieId": 123, "user": "Name", "review": "Text" }` |
| `GET` | `/:id` | Get a single review by `_id` | — |
| `PUT` | `/:id` | Update an existing review | `{ "user": "Name", "review": "Updated text" }` |
| `DELETE` | `/:id` | Delete a review | — |

## Getting Started

### Prerequisites

- [Node.js](https://www.google.com/search?q=https%3A%2F%2Fnodejs.org%2F) (v18+ recommended)
- A [MongoDB Atlas](https://www.google.com/search?q=https%3A%2F%2Fwww.mongodb.com%2Fatlas) cluster and database user
- A static file server such as the **Live Server** extension in VS Code

### 1. Run the Backend

```bash
cd review-backend
npm install
cp .env.example .env
```

Open `.env` and fill in your MongoDB Atlas credentials:

```env
MONGO_USERNAME=your_atlas_username
MONGO_PASSWORD=your_atlas_password
```

Start the server:

```bash
npm start
```

The API runs at `http://localhost:8000`.

### 2. Run the Frontend

Open `CineVault/index.html` with VS Code **Live Server** (or any local static server). Make sure `review-backend` is running on port `8000` so reviews can load and save.

## Security Note

Never commit your `.env` file or database credentials to GitHub. `.gitignore` already excludes `.env` and `node_modules/`.
