import ErrorHandler from '../utils/ErrorHandler.js';

export const genetatedErrors = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    
    // Log the error for backend debugging
    console.error(`[Error Handler] ${err.name || 'Error'}: ${err.message}`);
    if (err.stack && process.env.NODE_ENV !== 'production') {
        console.error(err.stack);
    }

    res.status(statusCode).json({
        success: false,
        error: err.message || "Internal Server Error",
        errName: err.name || "Error"
    });
};
