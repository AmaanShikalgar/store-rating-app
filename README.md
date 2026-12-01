Store Ratings App

This is my submission for the Roxiler Systems FullStack Intern Coding Challenge. It is a web application where users can rate stores registered on the platform from 1 to 5.

Live link: https://client-six-cyan.vercel.app


About the project

There is a single login for everyone, and what you can do depends on your role.

The admin can add stores, normal users and admin users. The admin dashboard shows the total number of users, stores and ratings. The admin can also see a list of all users and stores, filter them by name, email, address and role, and click on a user to see their details. If the user is a store owner, their store rating is shown as well.

A normal user can sign up, log in, see all the stores, search them by name and address, and give a rating from 1 to 5. They can also change a rating they gave before and update their password.

A store owner can log in, see the average rating of their store and the list of users who rated it, and update their password.

All tables can be sorted in ascending and descending order by clicking on the column headings.


Tech stack

Frontend: React with Vite

Backend: Node.js with Express

Database: PostgreSQL


Form validations

Name should be between 20 and 60 characters.

Address can be at most 400 characters.

Password should be 8 to 16 characters with at least one uppercase letter and one special character.

Email should be a valid email address.

These checks are done on both the frontend and the backend.


Folders

The client folder has the React frontend and the server folder has the Express backend. The database tables are in server/schema.sql and server/seedAdmin.js is a small script to create the first admin account.


How to run it locally

1. Create a PostgreSQL database and run the server/schema.sql file in it to create the tables.

2. Go to the server folder, make a copy of .env.example and name it .env, then fill in your database details and a JWT secret.

3. In the server folder run npm install, then create an admin account with node seedAdmin.js followed by the email, password and name (the name must be at least 20 characters). After that start the backend with npm run dev. It runs on port 5000.

4. Go to the client folder, run npm install and then npm run dev. Open http://localhost:5173 in the browser and log in with the admin account.
