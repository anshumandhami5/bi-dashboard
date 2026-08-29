# AuraMetrics - Data Analytics & Business Intelligence Dashboard

A clean, responsive, and modern Data Analytics and Business Intelligence (BI) MVP built using React.js, Tailwind CSS v4, Recharts, and Express.js.

## System Architecture

The project is split into two cleanly separated folders:
- **`backend/`**: A Node.js and Express API server handling calculations, raw aggregations, file uploads, and reports generation.
- **`frontend/`**: A Vite-powered React single page application styled with Tailwind CSS v4 and Recharts.

Database store is zero-configuration: It uses a local JSON file (`backend/data.json`) which is auto-seeded with sample data on startup.

---

## Quick Start

### 1. Backend Setup & Run

Open your terminal, navigate to the `backend/` directory, and run the following:

```bash
cd backend
npm install
npm run dev
```

The server will start at `http://localhost:5001`. It will automatically generate and seed `data.json` if it doesn't already exist.

### 2. Frontend Setup & Run

Open a new terminal window, navigate to the `frontend/` directory, and run:

```bash
cd frontend
npm install
npm run dev
```

The application will launch at `http://localhost:3000`. In development, Vite will automatically proxy API calls from `http://localhost:3000/api/*` to `http://localhost:5001/api/*`.

---

## Project Structure

```text
bi-dashboard/
├── backend/
│   ├── uploads/            # Temporary CSV uploads directory
│   ├── data.json           # Local JSON Database
│   ├── server.js           # API server, aggregation logic, & mock data generation
│   └── package.json        # Express, Multer, CSV Parser configuration
│
└── frontend/
    ├── index.html          # Web entry point with Google Fonts (Inter)
    ├── vite.config.js      # Vite compilation configurations with Tailwind v4 & API proxies
    ├── package.json        # Frontend React, Tailwind, Recharts configurations
    └── src/
        ├── main.jsx        # React DOM render entrypoint
        ├── index.css       # Tailwind v4 import & global glassmorphism custom classes
        └── App.jsx         # Complete dashboard dashboard view
```

---

## CSV Import Schema

You can import custom datasets by uploading a CSV file. The CSV columns are parsed case-insensitively and matched to the system's columns:
* **OrderID**: Unique identifier for the order (e.g. `ORD-1001`).
* **Date**: Transaction date in `YYYY-MM-DD` format (e.g. `2026-08-22`).
* **CustomerEmail**: Purchaser's email address (e.g. `customer@domain.com`).
* **ProductName**: Description or name of product sold (e.g. `Wireless Headphones`).
* **Category**: Broad classification for classification charts (e.g. `Electronics`).
* **Price**: Unit cost of item (numeric, e.g. `99.99`).
* **Quantity**: Number of items sold (numeric, e.g. `2`).

*Tip: You can download the current dataset as a CSV by pressing the **"Export Report"** button or the **"Download Sample CSV"** link to use as an import template!*
