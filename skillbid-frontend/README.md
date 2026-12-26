# SkillBid Frontend (Dark Theme + Multi-Tab Role Auth)

## Features
- **Dark Theme UI** built with React 18, Vite, and Tailwind CSS
- **Custom Geometric Logo** (`SkillBidLogo` SVG prism/bidding-diamond mark)
- **Multi-Tab Isolated Auth** using `sessionStorage` so Admin, Client, and Freelancer can be logged in simultaneously in separate browser tabs
- **Live API + Demo Fallback**: Connects to `http://localhost:8080` (API Gateway) and gracefully supports 1-click demo login if the backend is offline

## How to Run
```bash
npm install
npm run dev
```
App will open at `http://localhost:3000`.
