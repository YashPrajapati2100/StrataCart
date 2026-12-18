# StrataCart
Microservices e-commerce platform: React + Vite storefront, Node.js/Express services, MongoDB (Mongoose), Redis, NGINX gateway, Docker Compose.

## Architecture
React storefront and NGINX gateway (port 8080) -> users, catalog, cart, orders, payments, notifications.
MongoDB (databases `users`, `catalog`, `orders`, data kept in the `mongo` volume) stores accounts, products and orders; Redis stores carts.

## Run
    cp .env.example .env     # set JWT_SECRET and MONGO_PASSWORD (letters and digits only)
    docker compose up --build
Open http://localhost:8080. Demo products are seeded on first start. Payments and notifications are mocks.

## Test
    node scripts/smoke.mjs   # needs Node 18+, stack running; checks register, login, products, cart, checkout, orders

## Frontend development
    cd web && npm install && npm run dev    # http://localhost:5173, proxies /api to the gateway on :8080

## Notes
- Scale a service: `docker compose up -d --scale catalog=3`
- Stock updates are atomic per product. Mongo transactions need a replica set, so a failed multi-item reservation is rolled back by code.
- Order numbers in the UI are the last 6 characters of the MongoDB id.
- To create an admin, run in mongosh: `use users; db.users.updateOne({email:"you@example.com"},{$set:{role:"admin"}})`
