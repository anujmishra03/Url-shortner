# URL Shortener

A backend URL Shortener built with **Node.js, Express.js, MongoDB, and Redis**. It converts long URLs into short, shareable links, redirects users to their original destinations, tracks click analytics, and uses Redis caching to improve redirect performance.

## Features

- **URL Shortening:** Generate unique short codes using Nano ID.
- **URL Redirection:** Redirect short URLs to their original destinations using HTTP 302.
- **Click Tracking:** Track the number of clicks for each shortened URL.
- **Redis Caching:** Cache original URLs in Redis to reduce repeated MongoDB lookups.
- **Cache Expiration:** Automatically expire cached URLs after one hour.
- **URL Statistics:** Retrieve click counts and details for individual URLs.
- **URL Management:** List and delete shortened URLs.
- **Pagination:** Retrieve URL records in paginated results.
- **Analytics Dashboard:** View total URLs, total clicks, and the five most popular URLs.
- **Rate Limiting:** Restrict URL creation to five requests per minute per client.
- **Security Headers:** Use Helmet to add security-related HTTP headers.
- **CORS Configuration:** Configure allowed browser origins.
- **Request Validation:** Validate submitted URLs and restrict accepted protocols to HTTP and HTTPS.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework and REST API |
| MongoDB | Persistent URL storage |
| Mongoose | MongoDB object modeling |
| Redis | URL caching |
| Nano ID | Unique short-code generation |
| Helmet | HTTP security headers |
| CORS | Cross-origin request configuration |
| express-rate-limit | API rate limiting |
| dotenv | Environment variable management |

## Project Structure

```text
url-shortener/
│
├── config/
│   ├── db.js
│   └── redis.js
│
├── controllers/
│   └── urlController.js
│
├── models/
│   └── Url.js
│
├── routes/
│   └── urlRoutes.js
│
├── .env
├── .gitignore
├── package.json
└── server.js
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
cd url-shortener
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
BASE_URL=http://localhost:3000
REDIS_URL=redis://localhost:6379
```

Replace the MongoDB connection string with your own MongoDB URI.

### 4. Start Redis

If you have Docker installed:

```bash
docker run -d \
  --name url-shortener-redis \
  -p 6379:6379 \
  redis:7-alpine
```

Verify that Redis is running:

```bash
docker exec -it url-shortener-redis redis-cli ping
```

Expected output:

```text
PONG
```

### 5. Start the application

```bash
npm run dev
```

The server will start at:

```text
http://localhost:3000
```

## API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/shorten` | Create a short URL |
| GET | `/:shortCode` | Redirect to original URL |
| GET | `/api/stats/:shortCode` | Get URL statistics |
| GET | `/api/urls` | Get all URLs with pagination |
| DELETE | `/api/urls/:shortCode` | Delete a shortened URL |
| GET | `/api/analytics` | Get dashboard analytics |

## API Usage

### 1. Create a Short URL

**POST** `/api/shorten`

Request body:

```json
{
  "url": "https://www.google.com/"
}
```

Example response:

```json
{
  "message": "URL shortened successfully",
  "originalUrl": "https://www.google.com/",
  "shortCode": "8ojR-Q",
  "shortUrl": "http://localhost:3000/8ojR-Q"
}
```

The generated short code will be unique.

### 2. Redirect to Original URL

**GET** `/:shortCode`

Example:

```text
http://localhost:3000/8ojR-Q
```

The server redirects the client to the original URL and increments its click count.

### 3. Get URL Statistics

**GET** `/api/stats/:shortCode`

Returns information about a shortened URL, including:

- Original URL
- Short code
- Total clicks
- Creation date

### 4. Get All URLs

**GET** `/api/urls?page=1&limit=10`

Supports pagination using page and limit query parameters.

### 5. Delete a URL

**DELETE** `/api/urls/:shortCode`

Deletes the corresponding URL record and invalidates its Redis cache entry.

### 6. Get Dashboard Analytics

**GET** `/api/analytics`

Returns:

- Total number of shortened URLs
- Total clicks across URLs
- Top five popular URLs

## Redis Caching Workflow

Redis is used to cache original URLs and reduce repeated database reads during redirection.

1. A user requests a short URL.
2. The application checks Redis for the corresponding short code.
3. If the URL exists in Redis (**Cache Hit**), the application retrieves the original URL from the cache.
4. If it does not exist (**Cache Miss**), the application fetches the URL from MongoDB and stores it in Redis.
5. The cached entry expires automatically after 3600 seconds.
6. Click counts are updated in MongoDB.

Example Redis commands:

```bash
docker exec -it url-shortener-redis redis-cli
```

```redis
GET url:8ojR-Q
TTL url:8ojR-Q
```

## Rate Limiting

The URL creation endpoint is protected using `express-rate-limit`.

Current configuration:

- Time window: 1 minute
- Maximum requests: 5 per client IP
- HTTP status after exceeding the limit: `429 Too Many Requests`

This helps prevent excessive URL creation requests and basic API abuse.

## Database Indexing

MongoDB indexes are used to improve query performance.

The short-code field has a unique index to prevent duplicate short codes.

A compound index can support URL listing sorted by creation date and document ID.

## Testing

You can test the API using:

- Postman
- PowerShell
- cURL

Example:

```bash
curl.exe -X POST http://localhost:3000/api/shorten \
  -H "Content-Type: application/json" \
  -d "{\"url\":\"https://example.com\"}"
```

## Future Improvements

- JWT-based authentication and user-specific URL ownership.
- Distributed rate limiting using Redis.
- QR code generation for shortened URLs.
- Custom short URLs.
- URL expiration and automatic cleanup.
- Advanced analytics and traffic insights.
- Frontend dashboard.
- Production deployment and monitoring.

## Author

**Anuj Mishra**

- GitHub: [anujmishra03](https://github.com/anujmishra03)
- LinkedIn: [Anuj Mishra](https://www.linkedin.com/in/anuj-mishra-680042295/)
- Portfolio: [Visit Portfolio](https://portfolio-phi-blond-66.vercel.app/)

---

If you find this project useful, consider giving it a ⭐ on GitHub.
