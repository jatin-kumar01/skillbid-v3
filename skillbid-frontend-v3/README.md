# SkillBid Frontend v3 (Full Overview + True Multi-Tab Isolation)

## Key Fixes
1. **Rich Overview for Every Role**: Matches the full dashboard layout with 4 KPI cards, Recent Users / Proposals / Active Contracts, Recent Marketplace Projects, Quick Actions, and Live Notifications.
2. **True Multi-Tab Isolation (`window.name` + `?tab=` URL param + `sessionStorage`)**: Click `+ Open New Role Tab` in the sidebar (or open a new tab directly) to run Admin, Client, and Freelancer side-by-side without Tab 1 ever switching to Client.
3. **Sticky Sidebar Fix**: `Sign Out (This Tab)` and `+ Open New Role Tab` buttons never get cut off.

## How to Run
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.
