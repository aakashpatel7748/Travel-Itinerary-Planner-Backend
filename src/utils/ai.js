import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI SDK if API key exists
const getGeminiModel = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' }
    });
};

/**
 * Helper to convert file buffer to Gemini's inlineData format
 */
const fileToGenerativePart = (buffer, mimeType) => {
    return {
        inlineData: {
            data: buffer.toString('base64'),
            mimeType
        }
    };
};

/**
 * Primary function to analyze a travel booking document and generate an itinerary
 */
export const extractAndGenerateItinerary = async (fileBuffer, fileName, mimeType) => {
    const model = getGeminiModel();

    if (model) {
        console.log(`[AI Engine] Using live Gemini 1.5 Flash API to parse ${fileName}...`);
        try {
            const filePart = fileToGenerativePart(fileBuffer, mimeType);
            const prompt = `
You are an expert AI travel planner and ticketing agent. Your goal is to extract key travel booking information from the uploaded travel ticket/document and generate a highly personalized, creative, and beautiful day-by-day travel itinerary.

Please perform two steps:
1. Extract booking information:
   - Travel Type (Flight, Hotel, Train, Bus, or Other)
   - Carrier or Hotel Name (e.g., Emirates, Marriott)
   - Booking reference number or PNR
   - Date and time of the booking
   - Source/Origin (e.g., Delhi, DEL) and Destination (e.g., Mumbai, BOM)
   - Traveler/Guest Name
   - Price or cost if mentioned.
   
2. Generate a custom 3-day travel itinerary starting on the date of travel (or today if not found) for the destination. The itinerary must contain day-by-day timings (morning, afternoon, evening), custom activities, specific sights, local dining options, and estimated costs or safety tips.

You MUST respond strictly in the following JSON structure:
{
  "title": "A descriptive name for the trip (e.g. Romantic Getaway to Paris, Business Trip to Tokyo)",
  "destination": "The destination city/country",
  "travelType": "Flight" | "Hotel" | "Train" | "Bus" | "Other",
  "extractedData": {
    "carrierOrHotel": "Carrier or Hotel Name",
    "referenceNumber": "Booking Reference/PNR",
    "date": "Booking Date (YYYY-MM-DD)",
    "time": "Booking Time",
    "source": "Source city",
    "destination": "Destination city",
    "travelerName": "Name of traveler",
    "price": "Price/Cost"
  },
  "structuredItinerary": {
    "days": [
      {
        "dayNumber": 1,
        "date": "Day 1 Date (YYYY-MM-DD)",
        "theme": "Theme or highlight of the day",
        "activities": [
          {
            "time": "09:00 AM",
            "title": "Activity Name",
            "description": "Description of what the traveler will do here",
            "location": "Specific location/place name",
            "cost": "Estimated cost (e.g. Free, $15, 500 INR)"
          }
        ]
      }
    ]
  }
}
`;

            const result = await model.generateContent([prompt, filePart]);
            const responseText = result.response.text();
            console.log("[AI Engine] Gemini Response parsed successfully.");
            return JSON.parse(responseText);

        } catch (error) {
            console.error("[AI Engine] Error with Gemini API, falling back to mock engine:", error.message);
            return generateMockItinerary(fileName);
        }
    } else {
        console.log(`[AI Engine] GEMINI_API_KEY not found in .env. Using mock fallback engine for ${fileName}...`);
        return generateMockItinerary(fileName);
    }
};

/**
 * Custom Mock Travel Planner for rich demo itineraries
 */
const generateMockItinerary = (fileName) => {
    const nameLower = fileName.toLowerCase();
    
    let dest = "Paris";
    let type = "Flight";
    let carrierOrHotel = "Air France";
    let refNum = "AF-49271";
    let source = "Mumbai (BOM)";
    
    // Choose destination based on keywords in the uploaded filename
    if (nameLower.includes("goa") || nameLower.includes("beach")) {
        dest = "Goa";
        type = "Flight";
        carrierOrHotel = "IndiGo Airlines";
        refNum = "6E-5021";
        source = "Delhi (DEL)";
    } else if (nameLower.includes("tokyo") || nameLower.includes("japan") || nameLower.includes("hotel")) {
        dest = "Tokyo";
        type = nameLower.includes("hotel") ? "Hotel" : "Flight";
        carrierOrHotel = type === "Hotel" ? "Shinjuku Granbell Hotel" : "Japan Airlines";
        refNum = type === "Hotel" ? "HTL-TOK-987" : "JL-402";
        source = "New York (JFK)";
    } else if (nameLower.includes("bali") || nameLower.includes("indonesia")) {
        dest = "Bali";
        type = "Flight";
        carrierOrHotel = "Singapore Airlines";
        refNum = "SQ-892";
        source = "Singapore (SIN)";
    } else if (nameLower.includes("london") || nameLower.includes("uk")) {
        dest = "London";
        type = "Flight";
        carrierOrHotel = "British Airways";
        refNum = "BA-112";
        source = "Mumbai (BOM)";
    } else if (nameLower.includes("railway") || nameLower.includes("railways") || nameLower.includes("train") || nameLower.includes("kamlapati") || nameLower.includes("gadarwara") || nameLower.includes("indian")) {
        dest = "Gadarwara";
        type = "Train";
        carrierOrHotel = "Indian Railways (12186 - Shridham Sf Express)";
        refNum = "425-8930147";
        source = "Rani Kamlapati (RKMP)";
    }

    const mockDatabases = {
        "Paris": {
            title: "Romantic Parisian Explorer & Louvre Tour",
            travelerName: "Aakash Patel",
            price: "€450.00",
            days: [
                {
                    dayNumber: 1,
                    date: "Day 1",
                    theme: "Historic Core & Seine River Cruise",
                    activities: [
                        {
                            time: "09:30 AM",
                            title: "Welcome Coffee & Croissant",
                            description: "Start your Parisian journey at Café de Flore, a historic literary café in Saint-Germain-des-Prés.",
                            location: "Café de Flore, Paris",
                            cost: "€12"
                        },
                        {
                            time: "11:00 AM",
                            title: "Louvre Museum Audio Guide Tour",
                            description: "Walk inside the world's largest art museum and view iconic masterpieces like the Mona Lisa and Venus de Milo.",
                            location: "Musée du Louvre",
                            cost: "€22"
                        },
                        {
                            time: "03:30 PM",
                            title: "Stroll along the Champs-Élysées",
                            description: "Walk up the famous shopping boulevard towards the majestic Arc de Triomphe.",
                            location: "Avenue des Champs-Élysées",
                            cost: "Free"
                        },
                        {
                            time: "07:30 PM",
                            title: "Seine River Dinner Cruise",
                            description: "Experience Paris lit up at night while enjoying a gourmet 3-course French dinner on a glass canopy boat.",
                            location: "Bateaux Parisiens, near Eiffel Tower",
                            cost: "€85"
                        }
                    ]
                },
                {
                    dayNumber: 2,
                    date: "Day 2",
                    theme: "Eiffel Views & Bohemian Montmartre",
                    activities: [
                        {
                            time: "09:00 AM",
                            title: "Ascend the Eiffel Tower",
                            description: "Take the elevators to the summit of the Eiffel Tower for a breathtaking 360-degree panorama of the entire city.",
                            location: "Eiffel Tower, Champ de Mars",
                            cost: "€27"
                        },
                        {
                            time: "01:00 PM",
                            title: "Savor French Crêpes in Montmartre",
                            description: "Enjoy traditional sweet and savory crêpes at a local crêperie on the winding streets of Montmartre.",
                            location: "La Crêperie de Brocéliande",
                            cost: "€18"
                        },
                        {
                            time: "03:00 PM",
                            title: "Visit Sacré-Cœur Basilica",
                            description: "Explore the beautiful white basilica sitting atop Paris's highest hill and enjoy street artists at Place du Tertre.",
                            location: "Sacré-Cœur, Montmartre",
                            cost: "Free"
                        },
                        {
                            time: "08:00 PM",
                            title: "Gourmet French Dinner in Marais",
                            description: "Relish classic French onion soup and Beef Bourguignon in a charming, historic medieval setting.",
                            location: "Le Coude à Coude, Marais",
                            cost: "€45"
                        }
                    ]
                },
                {
                    dayNumber: 3,
                    date: "Day 3",
                    theme: "Palace of Versailles Grand Tour",
                    activities: [
                        {
                            time: "09:00 AM",
                            title: "Versailles Palace Royal Journey",
                            description: "Take the RER train to Versailles to tour the breathtaking Hall of Mirrors and the King's Chambers.",
                            location: "Palace of Versailles",
                            cost: "€20 (Train ticket €4)"
                        },
                        {
                            time: "01:30 PM",
                            title: "Royal Gardens Picnic",
                            description: "Rent a boat on the Grand Canal and enjoy fresh baguettes, cheese, and grapes in the magnificent gardens designed by André Le Nôtre.",
                            location: "Versailles Royal Gardens",
                            cost: "€25"
                        },
                        {
                            time: "06:00 PM",
                            title: "Souvenir Shopping & Departure Preparations",
                            description: "Browse premium teas, chocolates, and unique souvenirs at Galeries Lafayette department store.",
                            location: "Galeries Lafayette Haussmann",
                            cost: "Varies"
                        }
                    ]
                }
            ]
        },
        "Goa": {
            title: "Sun-Kissed Goa Beach & Cultural Escape",
            travelerName: "Aakash Patel",
            price: "7,800 INR",
            days: [
                {
                    dayNumber: 1,
                    date: "Day 1",
                    theme: "North Goa Beaches & Sunset Beats",
                    activities: [
                        {
                            time: "09:30 AM",
                            title: "Traditional Goan Breakfast",
                            description: "Relish spicy bhaji-pao and hot chai at a beachside cafe in Anjuna.",
                            location: "Anjuna Beach Cafe",
                            cost: "250 INR"
                        },
                        {
                            time: "11:30 AM",
                            title: "Water Sports at Baga Beach",
                            description: "Engage in thrilling parasailing and jet-skiing sessions overseen by certified safety professionals.",
                            location: "Baga Beach Watersports Hub",
                            cost: "1,500 INR"
                        },
                        {
                            time: "05:00 PM",
                            title: "Sunset Views from Chapora Fort",
                            description: "Hike up to the famous Dil Chahta Hai fort ruins for a golden hour panoramic view of Vagator Beach.",
                            location: "Chapora Fort, Vagator",
                            cost: "Free"
                        },
                        {
                            time: "08:30 PM",
                            title: "Beach Shack Dinner & Live Music",
                            description: "Enjoy fresh garlic butter lobsters and vindaloo curry right on the sand with live acoustic bands.",
                            location: "Curlies Beach Shack, Anjuna",
                            cost: "1,200 INR"
                        }
                    ]
                },
                {
                    dayNumber: 2,
                    date: "Day 2",
                    theme: "Heritage Churches & Spice Plantation",
                    activities: [
                        {
                            time: "09:00 AM",
                            title: "Old Goa Heritage Church Tour",
                            description: "Explore the stunning Portuguese colonial architecture of the Basilica of Bom Jesus, which houses the remains of St. Francis Xavier.",
                            location: "Basilica of Bom Jesus, Old Goa",
                            cost: "Free"
                        },
                        {
                            time: "12:30 PM",
                            title: "Organic Spice Plantation & Buffet",
                            description: "Go on a guided walk showcasing vanilla, cinnamon, and pepper plants, followed by a traditional Goan buffet served on banana leaves.",
                            location: "Sahakari Spice Farm, Ponda",
                            cost: "500 INR"
                        },
                        {
                            time: "05:00 PM",
                            title: "Mandovi River Luxury Cruise",
                            description: "Enjoy a scenic sunset cruise on the Mandovi river with traditional Goan folk dances and DJ music.",
                            location: "Panaji Mandovi Jetty",
                            cost: "600 INR"
                        }
                    ]
                },
                {
                    dayNumber: 3,
                    date: "Day 3",
                    theme: "South Goa Tranquility & Dudhsagar",
                    activities: [
                        {
                            time: "08:00 AM",
                            title: "Dudhsagar Waterfall Trek",
                            description: "Take an exciting 4x4 open jeep ride through the jungle to see the spectacular four-tiered milky white waterfall.",
                            location: "Dudhsagar Falls National Park",
                            cost: "1,100 INR"
                        },
                        {
                            time: "03:00 PM",
                            title: "Relax at Palolem Beach",
                            description: "Walk along the crescent-shaped beach lined with coconut palms and colorful wooden cottages.",
                            location: "Palolem Beach, South Goa",
                            cost: "Free"
                        }
                    ]
                }
            ]
        },
        "Tokyo": {
            title: "Tokyo Cyberpunk & Ancient Tradition Odyssey",
            travelerName: "Aakash Patel",
            price: "¥85,000",
            days: [
                {
                    dayNumber: 1,
                    date: "Day 1",
                    theme: "Historic Asakusa & Neon Shinjuku",
                    activities: [
                        {
                            time: "09:00 AM",
                            title: "Senso-ji Temple Exploration",
                            description: "Walk through the Kaminarimon gate and explore Tokyo's oldest Buddhist temple dating back to 628 AD.",
                            location: "Asakusa, Tokyo",
                            cost: "Free"
                        },
                        {
                            time: "12:00 PM",
                            title: "Handmade Ramen Lunch",
                            description: "Order rich pork or soy broth ramen via a ticket vending machine at a classic counter-style shop.",
                            location: "Ichiran Ramen, Asakusa",
                            cost: "¥1,200"
                        },
                        {
                            time: "03:00 PM",
                            title: "Meiji Shrine & Harajuku fashion",
                            description: "Walk through the giant wooden torii gate inside a quiet forest, then transition immediately to the quirky fashion shops of Takeshita Street.",
                            location: "Harajuku & Yoyogi Park",
                            cost: "Free"
                        },
                        {
                            time: "07:30 PM",
                            title: "Shinjuku Omoide Yokocho Dining",
                            description: "Eat delicious grilled yakitori skewers inside a nostalgic, narrow alleyway showcasing post-war Tokyo aesthetics.",
                            location: "Omoide Yokocho, Shinjuku",
                            cost: "¥3,500"
                        }
                    ]
                },
                {
                    dayNumber: 2,
                    date: "Day 2",
                    theme: "Futuristic Digital Art & Shibuya Crossing",
                    activities: [
                        {
                            time: "10:00 AM",
                            title: "teamLab Planets Digital Art Museum",
                            description: "Walk barefoot through glowing water, rooms of infinite crystal lights, and floating flower gardens.",
                            location: "Toyosu, Tokyo",
                            cost: "¥3,800"
                        },
                        {
                            time: "01:30 PM",
                            title: "Tsukiji Outer Market Sushi Feast",
                            description: "Savor melt-in-your-mouth fresh Bluefin tuna nigiri, tamagoyaki omelets, and grilled scallops from street vendors.",
                            location: "Tsukiji Outer Market",
                            cost: "¥4,000"
                        },
                        {
                            time: "05:00 PM",
                            title: "Shibuya Crossing & Shibuya Sky",
                            description: "Walk the world's busiest pedestrian crossing, then ascend to the open-air rooftop observation deck for amazing sunset views.",
                            location: "Shibuya Scramble, Tokyo",
                            cost: "¥2,200"
                        }
                    ]
                },
                {
                    dayNumber: 3,
                    date: "Day 3",
                    theme: "Akihabara Tech Culture & Tokyo Tower",
                    activities: [
                        {
                            time: "10:30 AM",
                            title: "Akihabara Electronic Town Tour",
                            description: "Browse retro video game shops, anime figures, and multi-story electronics department stores.",
                            location: "Akihabara, Tokyo",
                            cost: "Free"
                        },
                        {
                            time: "06:00 PM",
                            title: "Farewell Izakaya Dinner",
                            description: "Raise a glass and share small plates of sashimi, tempura, and edamame with your group.",
                            location: "Torikizoku Izakaya, Minato",
                            cost: "¥3,000"
                        }
                    ]
                }
            ]
        },
        "Bali": {
            title: "Tranquil Ubud Sacred Forests & Bali Temple Escape",
            travelerName: "Aakash Patel",
            price: "Rp 3,500,000",
            days: [
                {
                    dayNumber: 1,
                    date: "Day 1",
                    theme: "Ubud Sacred Forests & Royal Heritage",
                    activities: [
                        {
                            time: "09:00 AM",
                            title: "Ubud Monkey Forest Adventure",
                            description: "Hike through a lush nutmeg forest inhabited by over 1,000 friendly long-tailed macaques.",
                            location: "Monkey Forest Sanctuary, Ubud",
                            cost: "Rp 80,000"
                        },
                        {
                            time: "12:30 PM",
                            title: "Lunch overlooking Tegallalang Rice Terraces",
                            description: "Enjoy traditional Indonesian Nasi Goreng with spectacular views of the emerald-green tiered rice paddies.",
                            location: "Tegallalang Organic Cafe",
                            cost: "Rp 120,000"
                        },
                        {
                            time: "03:30 PM",
                            title: "Ubud Palace & Art Market",
                            description: "Examine beautiful Balinese stone carvings at the Royal Palace and shop for hand-woven rattan bags.",
                            location: "Ubud Traditional Market",
                            cost: "Free"
                        }
                    ]
                },
                {
                    dayNumber: 2,
                    date: "Day 2",
                    theme: "Majestic Cliffs & Uluwatu Fire Dance",
                    activities: [
                        {
                            time: "10:00 AM",
                            title: "Tegenungan Waterfall Walk",
                            description: "Climb down to a magnificent jungle waterfall pool for a refreshing swim.",
                            location: "Tegenungan, Gianyar",
                            cost: "Rp 20,000"
                        },
                        {
                            time: "05:00 PM",
                            title: "Uluwatu Cliff Temple & Sunset",
                            description: "Visit a sea temple perched 70 meters high on a sheer ocean cliff, home to wild monkeys.",
                            location: "Pura Luhur Uluwatu",
                            cost: "Rp 50,000"
                        },
                        {
                            time: "06:00 PM",
                            title: "Traditional Kecak Fire Dance Show",
                            description: "Watch a mesmerizing sunset performance telling the Ramayana epic with a circle of 50 chanting men.",
                            location: "Uluwatu Amphitheater",
                            cost: "Rp 150,000"
                        }
                    ]
                }
            ]
        },
        "Gadarwara": {
            title: "Scenic Central India Shridham Train Expedition",
            travelerName: "Rahul Sharma",
            price: "520 INR",
            days: [
                {
                    dayNumber: 1,
                    date: "Day 1",
                    theme: "Arrival, Comfort Food & Shakkar River Stroll",
                    activities: [
                        {
                            time: "08:30 AM",
                            title: "Boarding and Train Journey Comfort",
                            description: "Relax in your Side Lower berth (seat 24) on the Shridham SF Express, enjoying scenic views of central Madhya Pradesh.",
                            location: "Rani Kamlapati (RKMP) to Gadarwara Route",
                            cost: "Included in Ticket"
                        },
                        {
                            time: "12:15 PM",
                            title: "Arrival at Gadarwara Station",
                            description: "De-board at Gadarwara Station. Take a local auto-rickshaw to your hotel and complete check-in.",
                            location: "Gadarwara (GAR) Railway Station",
                            cost: "50 INR"
                        },
                        {
                            time: "02:00 PM",
                            title: "Authentic Bundelkhand Lunch",
                            description: "Savor local cuisine like Daal Bafla and spicy aloo curry cooked with traditional local spices.",
                            location: "Gadarwara Local Dhaba",
                            cost: "150 INR"
                        },
                        {
                            time: "05:30 PM",
                            title: "Sunset Walk along Shakkar River",
                            description: "Enjoy a peaceful evening walk near the banks of the local Shakkar River bridge, watching the birds fly home.",
                            location: "Shakkar River Bank",
                            cost: "Free"
                        }
                    ]
                },
                {
                    dayNumber: 2,
                    date: "Day 2",
                    theme: "Damru Ghati Spiritual Visit & Local Sweets",
                    activities: [
                        {
                            time: "09:00 AM",
                            title: "Damru Ghati Temple Visit",
                            description: "Take a scenic drive to the famous Damru Ghati Temple which features a majestic giant Shiva statue with a miniature temple inside.",
                            location: "Damru Ghati, near Gadarwara",
                            cost: "Free"
                        },
                        {
                            time: "01:30 PM",
                            title: "Local Dal Tadka & Jeera Rice Lunch",
                            description: "Relish simple, piping hot North Indian comfort food cooked with pure ghee.",
                            location: "Shivhare Bhojnalaya",
                            cost: "120 INR"
                        },
                        {
                            time: "04:30 PM",
                            title: "Famous Local Sweet Tasting",
                            description: "Indulge in hot, fresh Jalebis and local peda from the iconic sweet vendors in the main market.",
                            location: "Main Market Sweets Lane",
                            cost: "60 INR"
                        }
                    ]
                },
                {
                    dayNumber: 3,
                    date: "Day 3",
                    theme: "Agricultural Farm Tour & Departure",
                    activities: [
                        {
                            time: "09:30 AM",
                            title: "Sugarcane and Pulse Farms Walk",
                            description: "Walk through lush green sugarcane fields and tur dal farms. Learn about the rich organic agriculture that Gadarwara is famous for.",
                            location: "Gadarwara Rural Farms",
                            cost: "Free"
                        },
                        {
                            time: "04:00 PM",
                            title: "Departure Packing and Souvenirs",
                            description: "Pack local farm-fresh pulses as high-quality souvenirs and prepare for your return journey.",
                            location: "Gadarwara Town Center",
                            cost: "Varies"
                        }
                    ]
                }
            ]
        }
    };

    const tripDetails = mockDatabases[dest] || mockDatabases["Paris"];
    
    return {
        title: tripDetails.title,
        destination: dest,
        travelType: type,
        extractedData: {
            carrierOrHotel,
            referenceNumber: refNum,
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
            time: "10:30 AM",
            source,
            destination: dest,
            travelerName: tripDetails.travelerName,
            price: tripDetails.price
        },
        structuredItinerary: {
            days: tripDetails.days
        }
    };
};
