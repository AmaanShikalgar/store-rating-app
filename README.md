# Store Ratings

A web app where users rate stores from 1 to 5. One login for three roles:

- **Admin**: dashboard with totals, add users and stores, view and filter all users and stores.
- **Normal user**: sign up, search stores, submit and change ratings, change password.
- **Store owner**: see who rated their store and the average rating, change password.

**Tech stack:** React (Vite), Express, PostgreSQL

## Project structure

```
client/   React frontend
server/   Express API
  schema.sql     database tables
  seedAdmin.js   creates the first admin account
```

## Run locally

### 1. Database

Create a Postgres database and run the schema:

```
psql -U postgres -c "CREATE DATABASE store_ratings"
psql -U postgres -d store_ratings -f server/schema.sql
```

### 2. Backend

```
cd server
cp .env.example .env     # then fill in your values
npm install
node seedAdmin.js admin@example.com Admin@123 "System Administrator Account"
npm run dev
```

The API runs on http://localhost:5000.

### 3. Frontend

```
cd client
npm install
npm run dev
```

Open http://localhost:5173 and log in with the admin account you created.

## Form validation

- Name: 20 to 60 characters
- Address: up to 400 characters
- Password: 8 to 16 characters, at least one uppercase letter and one special character
- Email: standard email format

## Deployment (Neon + Vercel)

1. **Database:** create a project on [Neon](https://neon.tech), open the SQL editor and run `server/schema.sql`. Copy the connection string.
2. **Backend:** import the repo on Vercel with root directory `server`. Add environment variables:
   - `DATABASE_URL` = Neon connection string
   - `JWT_SECRET` = a long random string
3. **Admin account:** from your machine, put the Neon `DATABASE_URL` in `server/.env` and run `node seedAdmin.js <email> <password> "<name>"`.
4. **Frontend:** import the same repo again on Vercel with root directory `client`. Add:
   - `VITE_API_URL` = the backend URL from step 2 (no trailing slash)
