# Vinaya accessories

Vinaya accessories is a clean full-stack jewelry storefront with a React frontend and an Express backend. It is set up to run immediately in demo mode, while still supporting MongoDB and Cloudinary when you are ready to move toward production.

## Stack

- `client/`: React + Vite + React Router + Redux Toolkit
- `server/`: Node.js + Express + optional MongoDB with Mongoose
- Demo-ready auth, cart, orders, and admin product routes

## Run locally

1. Install dependencies:
   - `npm install`
   - `npm install --prefix client`
   - `npm install --prefix server`
2. Copy env examples if you want custom values:
   - `client/.env.example`
   - `server/.env.example`
3. Start both apps:
   - `npm run dev`

Frontend: [http://localhost:5173](http://localhost:5173)  
Backend: [http://localhost:5000](http://localhost:5000)

## Demo accounts

- Customer: `hello@vinaya.com` / `Vinaya@123`
- Admin: `curator@vinaya.com` / `Admin@123`

## Production notes

- Set `VITE_API_URL` in the frontend if the API is hosted on a separate domain.
- Set `MONGO_URI` and `JWT_SECRET` on the backend before production.
- Add Cloudinary keys only if you want image uploads.
- Replace the starter SVG artwork in `client/public/products/` with your final product photography when ready.
