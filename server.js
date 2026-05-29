import dotenv from "dotenv";
import app from './src/app.js';
import connectToDatabase from './src/db/Database.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB Database
connectToDatabase();

// Listen on Port
const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`[Server] running on port ${port} in ${process.env.NODE_ENV || 'development'} mode.`);
});

export default app;
