import express from 'express';
import { 
    generateItinerary, 
    getMyItineraries, 
    getItineraryDetails, 
    toggleShareStatus, 
    getSharedItinerary, 
    deleteItinerary 
} from '../controller/itinerary.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Generate a new travel itinerary by uploading ticket/document
router.post('/', isAuthenticated, upload.single('file'), generateItinerary);

// Get travel history (previously generated itineraries)
router.get('/', isAuthenticated, getMyItineraries);

// Get details of a shared itinerary publicly (no login required!)
router.get('/share/:token', getSharedItinerary);

// Get specific itinerary details (requires auth, checks ownership unless public)
router.get('/:id', isAuthenticated, getItineraryDetails);

// Toggle the public sharing status of an itinerary
router.patch('/:id/share', isAuthenticated, toggleShareStatus);

// Delete an itinerary
router.delete('/:id', isAuthenticated, deleteItinerary);

export default router;
