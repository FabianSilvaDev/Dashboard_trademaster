:warning: **Important:** The application now requires the JSON backend to be running. The frontend alone will not persist data to disk.

## Quick Start

Open **two terminals** in `trade-master-pro/`.

### Terminal 1 — Backend
```bash
npm run server
```

The API will be available at `http://localhost:3000/api`.

### Terminal 2 — Frontend
```bash
ng serve
```

Then open `http://localhost:4200/login`.

## Alternative: run both with one command
```bash
npm run dev
```

This uses port **4201** to avoid conflicts with other Angular apps. Open `http://localhost:4201/login`.

## Demo credentials
```
Email:    demo@trademaster.pro
Password: demo123
```

## Where data is stored
User registration now writes to `server/src/db/users.json` (and the related portfolio to `portfolios.json`) through the backend. The frontend only keeps the active session id in `localStorage`; the actual JSON database lives in `server/src/db/`.

## Backend API
The Express server exposes REST endpoints for every table:

- `GET    /api/db` — full database snapshot
- `POST   /api/db` — replace full database
- `GET    /api/:table`
- `GET    /api/:table/:id`
- `POST   /api/:table`
- `PATCH  /api/:table/:id`
- `PUT    /api/:table/:id`
- `DELETE /api/:table/:id`

Where `:table` can be: `users`, `portfolios`, `assets`, `operations`, `reviews`, `strategies`, `tasks`, `calendar`, `currencies`, `attachments`, `notifications`, `settings`.

## Building

To build the frontend run:
```bash
ng build
```

Production artifacts are stored in `dist/trade-master-pro`.

## Running unit tests

```bash
ng test
```

## Additional Resources

For more information on using the Angular CLI, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
