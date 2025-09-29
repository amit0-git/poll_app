# Polling App

A simple full‑stack polling app where users can sign up, log in, create and manage their own polls, see all public polls, and vote.

## Tech Stack

- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, CORS
- Frontend: React (Vite), React Router, axios
- AI Tools: Cursor for checking the syntax and UI styling 
- 

## Project Structure

- backend: Express server and Mongoose models
- frontend: React app (Vite)



### Backend

- Install deps:
  - In `backend/`: `npm install`
- Configure MongoDB:
  - Defaults to `mongodb://localhost:27017/sample` in `backend/index.js`.
- Start the server:
  - Option A: `node index.js`
  - Option B (optional): add `"start": "node index.js"` to `backend/package.json` then run `npm start`.

The backend will run at `http://localhost:3000`.

### Frontend

- Install deps:
  - In `frontend/`: `npm install`
- Start the dev server:
  - `npm run dev` (Vite default is `http://localhost:5173`)


### Implementation of One vote per person per poll

- Poll contains voters list ,so list can't contain duplicate items.



- 