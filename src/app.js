import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { genetatedErrors } from './middleware/errors.js';
import authRoutes from "./routes/auth.js";
import itineraryRoutes from "./routes/itinerary.js";
import ErrorHandler from "./utils/ErrorHandler.js";

const app = express();

// Request Logger Middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// Configure CORS for standard React local host
console.log(`CORS configured to allow requests from: ${process.env.FRONTEND_URL || "http://localhost:5173"}`);
app.use(cors({
    origin: ["http://localhost:5173", process.env.FRONTEND_URL ],
    credentials: true
}));

// Body Parsers
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Backend API Routes
app.use('/api/auth', authRoutes);
app.use('/api/itineraries', itineraryRoutes);

// Server Root Status Page
app.get("/", (req, res) => {
    res.send("Orbitra Travel Itinerary AI Backend Server is live!");
});

// 404 Route Not Found
app.use((req, res, next) => {
    next(new ErrorHandler(`Route not found: ${req.originalUrl}`, 404));
});

// Global Error Handler Middleware
app.use(genetatedErrors);

export default app;
