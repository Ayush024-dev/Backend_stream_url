# backend_media

Professional backend for a media platform that allows admin users to upload media to Cloudinary and generate secure, time-limited streaming links. The service also logs viewer IPs for each media item.

## Key features
- Upload video/audio assets to Cloudinary
- Generate signed streaming URLs (expires in 10 minutes)
- Store media metadata in MongoDB
- Log unique viewer IP addresses per media
- Simple, modular code structure ready for authentication and admin workflows

## Tech stack
- Node.js (ESM)
- Express (assumed)
- MongoDB / Mongoose
- Cloudinary for media storage
- Optional: JWT-based auth for admin endpoints

## Prerequisites
- Node.js 18+
- npm or yarn
- MongoDB instance (local or hosted)
- Cloudinary account

## Environment variables
Create a `.env` file in the `server` directory with at least:

- MONGODB_URI=your_mongo_connection_string
- CLOUDINARY_CLOUD_NAME=your_cloud_name
- CLOUDINARY_API_KEY=your_api_key
- CLOUDINARY_API_SECRET=your_api_secret
- PORT=3000 (optional)
- JWT_SECRET=your_jwt_secret (if auth is enabled)

Make sure `.env` and `node_modules/` are ignored by git (the provided server/.gitignore covers these).

## Quick start (server)
1. Clone repository
2. Open a terminal in `c:\Users\Lenovo\Desktop\backend_media\server`
3. Install deps
   - npm: `npm install`
   - yarn: `yarn`
4. Create `.env` with the variables above
5. Start server
   - dev: `npm run dev` (if using nodemon)
   - prod: `npm start`

## API (core endpoints)
Note: endpoints below assume `/media` base path and that file uploads use `multipart/form-data` with the `file` field.

- POST /media
  - Description: Upload a media file and create metadata.
  - Body (form-data): title (string), type ("video" | "audio"), file (binary)
  - Response: 201 with created media object (includes signed file_url)

- GET /media/:id/stream-url
  - Description: Generate a new signed URL (10 minute expiry) for the media and log viewer IP.
  - Response: 200 with `{ streamingUrl, message }`

Sample curl (GET streaming URL):
curl -X GET "http://localhost:3000/media/<MEDIA_ID>/stream-url"

## Data models (summary)
- Media
  - title: String
  - type: "video" | "audio"
  - file_url: String (signed URL)
  - cloudinary_public_id: String
  - timestamps: createdAt, updatedAt

- MediaViewLog
  - media_id: ObjectId -> Media
  - viewed_by_ip: [String]
  - timestamp: Date (default now)

Unique viewer IPs are stored per media. IP extraction attempts to normalize `X-Forwarded-For` and IPv6 `::ffff:` mapped addresses.

## File structure (important files)
- server/controllers/media.controller.js — upload + streaming URL handlers + IP logging
- server/models/MediaAsset.model.js — Media schema
- server/models/MediaViewLog.js — Viewer IP log schema
- server/utils/cloudinary.js — Cloudinary upload helper
- server/.gitignore — ignores node_modules and .env

## Notes & security
- Signed URLs are short-lived (10 minutes). For production consider a CDN / signed streaming solution appropriate for your media type (HLS/DASH) and Cloudinary access patterns.
- Ensure admin endpoints are protected (JWT or session-based auth).
- Sanitize and validate uploads (file size, allowed formats).
- If behind a proxy/load balancer, ensure `X-Forwarded-For` is trusted so IP logging is accurate.

## Testing
- Add unit/integration tests as needed.
- For local manual test: upload a media item using a multipart POST, then request the streaming URL and confirm MediaViewLog updates.

## Contributing
- Fork & submit PRs. Keep changes small, include tests where meaningful, and document behavior changes.

If you want, I can also:
- Add example Postman collection
- Add sample env and npm scripts
- Create a basic admin auth scaffold
```// filepath: c:\Users\Lenovo\Desktop\backend_media\README.md
# backend_media

Professional backend for a media platform that allows admin users to upload media to Cloudinary and generate secure, time-limited streaming links. The service also logs viewer IPs for each media item.

## Key features
- Upload video/audio assets to Cloudinary
- Generate signed streaming URLs (expires in 10 minutes)
- Store media metadata in MongoDB
- Log unique viewer IP addresses per media
- Simple, modular code structure ready for authentication and admin workflows

## Tech stack
- Node.js (ESM)
- Express (assumed)
- MongoDB / Mongoose
- Cloudinary for media storage
- Optional: JWT-based auth for admin endpoints

## Prerequisites
- Node.js 18+
- npm or yarn
- MongoDB instance (local or hosted)
- Cloudinary account

## Environment variables
Create a `.env` file in the `server` directory with at least:

- MONGODB_URI=your_mongo_connection_string
- CLOUDINARY_CLOUD_NAME=your_cloud_name
- CLOUDINARY_API_KEY=your_api_key
- CLOUDINARY_API_SECRET=your_api_secret
- PORT=3000 (optional)
- JWT_SECRET=your_jwt_secret (if auth is enabled)

Make sure `.env` and `node_modules/` are ignored by git (the provided server/.gitignore covers these).

## Quick start (server)
1. Clone repository
2. Open a terminal in `c:\Users\Lenovo\Desktop\backend_media\server`
3. Install deps
   - npm: `npm install`
   - yarn: `yarn`
4. Create `.env` with the variables above
5. Start server
   - dev: `npm run dev` (if using nodemon)
   - prod: `npm start`

## API (core endpoints)
Note: endpoints below assume `/media` base path and that file uploads use `multipart/form-data` with the `file` field.

- POST /media
  - Description: Upload a media file and create metadata.
  - Body (form-data): title (string), type ("video" | "audio"), file (binary)
  - Response: 201 with created media object (includes signed file_url)

- GET /media/:id/stream-url
  - Description: Generate a new signed URL (10 minute expiry) for the media and log viewer IP.
  - Response: 200 with `{ streamingUrl, message }`

Sample curl (GET streaming URL):
curl -X GET "http://localhost:3000/media/<MEDIA_ID>/stream-url"

## Data models (summary)
- Media
  - title: String
  - type: "video" | "audio"
  - file_url: String (signed URL)
  - cloudinary_public_id: String
  - timestamps: createdAt, updatedAt

- MediaViewLog
  - media_id: ObjectId -> Media
  - viewed_by_ip: [String]
  - timestamp: Date (default now)

Unique viewer IPs are stored per media. IP extraction attempts to normalize `X-Forwarded-For` and IPv6 `::ffff:` mapped addresses.

## File structure (important files)
- server/controllers/media.controller.js — upload + streaming URL handlers + IP logging
- server/models/MediaAsset.model.js — Media schema
- server/models/MediaViewLog.js — Viewer IP log schema
- server/utils/cloudinary.js — Cloudinary upload helper
- server/.gitignore — ignores node_modules and .env

## Notes & security
- Signed URLs are short-lived (10 minutes). For production consider a CDN / signed streaming solution appropriate for your media type (HLS/DASH) and Cloudinary access patterns.
- Ensure admin endpoints are protected (JWT or session-based auth).
- Sanitize and validate uploads (file size, allowed formats).
- If behind a proxy/load balancer, ensure `X-Forwarded-For` is trusted so IP logging is accurate.

## Testing
- Add unit/integration tests as needed.
- For local manual test: upload a media item using a multipart POST, then request the streaming URL and confirm MediaViewLog updates.

## Contributing
- Fork & submit PRs. Keep changes small, include tests where meaningful, and document behavior changes.

## License
Specify your license (e.g. MIT) or replace this section with your chosen license.

If you want, I can also:
- Add example Postman collection
- Add sample env and npm scripts
- Create a basic