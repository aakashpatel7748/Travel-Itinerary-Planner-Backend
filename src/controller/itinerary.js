import Itinerary from '../models/Itinerary.js';
import { extractAndGenerateItinerary } from '../utils/ai.js';
import ErrorHandler from '../utils/ErrorHandler.js';
import { catchAsyncError } from '../middleware/catchAsyncError.js';

/**
 * Upload travel booking document and automatically generate AI itinerary
 */
export const generateItinerary = catchAsyncError(async (req, res, next) => {
    if (!req.file) {
        return next(new ErrorHandler('Please upload a travel booking document (PDF or Image)', 400));
    }

    try {
        // Call AI parsing utility
        const aiResult = await extractAndGenerateItinerary(
            req.file.buffer,
            req.file.originalname,
            req.file.mimetype
        );

        if (!aiResult || !aiResult.structuredItinerary) {
            return next(new ErrorHandler('AI could not parse the document. Please try a different ticket.', 422));
        }

        // Save generated itinerary to database
        const itinerary = await Itinerary.create({
            user: req.id,
            title: aiResult.title || `Trip to ${aiResult.destination || 'Selected Destination'}`,
            destination: aiResult.destination || 'Selected Destination',
            travelType: aiResult.travelType || 'Flight',
            extractedData: aiResult.extractedData || {},
            structuredItinerary: aiResult.structuredItinerary
        });

        res.status(201).json({
            success: true,
            message: 'Itinerary generated successfully!',
            itinerary
        });

    } catch (err) {
        console.error('Error generating itinerary:', err);
        return next(new ErrorHandler(err.message || 'Error processing document', 500));
    }
});

/**
 * Get all itineraries of the currently logged-in user
 */
export const getMyItineraries = catchAsyncError(async (req, res, next) => {
    const itineraries = await Itinerary.find({ user: req.id }).sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: itineraries.length,
        itineraries
    });
});

/**
 * Get itinerary details by ID (Supports owner access, or guest view if public)
 */
export const getItineraryDetails = catchAsyncError(async (req, res, next) => {
    const itinerary = await Itinerary.findById(req.params.id);

    if (!itinerary) {
        return next(new ErrorHandler('Itinerary not found', 404));
    }

    // Check if the current user is the owner
    const isOwner = req.id && itinerary.user.toString() === req.id;

    // Deny access if not the owner AND the itinerary is private
    if (!isOwner && !itinerary.isPublic) {
        return next(new ErrorHandler('You are not authorized to view this private itinerary', 403));
    }

    res.status(200).json({
        success: true,
        itinerary,
        isOwner
    });
});

/**
 * Toggle Itinerary Public Sharing status
 */
export const toggleShareStatus = catchAsyncError(async (req, res, next) => {
    const itinerary = await Itinerary.findById(req.params.id);

    if (!itinerary) {
        return next(new ErrorHandler('Itinerary not found', 404));
    }

    // Make sure only the owner can change sharing state
    if (itinerary.user.toString() !== req.id) {
        return next(new ErrorHandler('You are not authorized to share this itinerary', 403));
    }

    itinerary.isPublic = !itinerary.isPublic;
    await itinerary.save();

    res.status(200).json({
        success: true,
        message: `Itinerary is now ${itinerary.isPublic ? 'Publicly viewable' : 'Private'}`,
        isPublic: itinerary.isPublic,
        sharingToken: itinerary.sharingToken
    });
});

/**
 * Public route: Get itinerary details using a secure sharingToken (no auth required)
 */
export const getSharedItinerary = catchAsyncError(async (req, res, next) => {
    const itinerary = await Itinerary.findOne({ sharingToken: req.params.token });

    if (!itinerary) {
        return next(new ErrorHandler('Shared itinerary not found or invalid link', 404));
    }

    if (!itinerary.isPublic) {
        return next(new ErrorHandler('This shared itinerary has been set to private by the owner', 403));
    }

    res.status(200).json({
        success: true,
        itinerary
    });
});

/**
 * Delete itinerary
 */
export const deleteItinerary = catchAsyncError(async (req, res, next) => {
    const itinerary = await Itinerary.findById(req.params.id);

    if (!itinerary) {
        return next(new ErrorHandler('Itinerary not found', 404));
    }

    // Make sure only the owner can delete
    if (itinerary.user.toString() !== req.id) {
        return next(new ErrorHandler('You are not authorized to delete this itinerary', 403));
    }

    await itinerary.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Itinerary deleted successfully'
    });
});
