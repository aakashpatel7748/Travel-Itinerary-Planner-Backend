import mongoose from 'mongoose';
import crypto from 'crypto';

const itinerarySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    destination: {
        type: String,
        required: true,
        trim: true
    },
    travelType: {
        type: String,
        enum: ['Flight', 'Hotel', 'Train', 'Bus', 'Other'],
        default: 'Flight'
    },
    extractedData: {
        carrierOrHotel: String,
        referenceNumber: String,
        date: String,
        time: String,
        source: String,
        destination: String,
        travelerName: String,
        price: String
    },
    structuredItinerary: {
        days: [
            {
                dayNumber: Number,
                date: String,
                theme: String,
                activities: [
                    {
                        time: String,
                        title: String,
                        description: String,
                        location: String,
                        cost: String
                    }
                ]
            }
        ]
    },
    sharingToken: {
        type: String,
        unique: true
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Pre-save hook to generate a unique sharing token for sharing
itinerarySchema.pre('save', function (next) {
    if (!this.sharingToken) {
        this.sharingToken = crypto.randomBytes(16).toString('hex');
    }
    next();
});

export default mongoose.model('Itinerary', itinerarySchema);
