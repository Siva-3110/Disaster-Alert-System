const axios = require('axios');
const Alert = require('../models/Alert');

// Determine Severity Level
const calculateSeverity = (temp, wind, rain) => {
    // HIGH: Heavy Rain (>10mm/h) OR Strong Wind (>20m/s) OR Extreme Temp (>45C or < -10C)
    if (rain > 10 || wind > 20 || temp > 45 || temp < -10) {
        return 'HIGH';
    }
    // MEDIUM: Moderate Rain (2-10mm/h) OR Moderate Wind (10-20m/s)
    if ((rain > 2 && rain <= 10) || (wind > 10 && wind <= 20)) {
        return 'MEDIUM';
    }
    // LOW: Normal Conditions
    return 'LOW';
};

// Generate an appropriate message based on conditions
const generateMessage = (severity, rain, wind, temp) => {
    if (severity === 'HIGH') return "Severe weather detected. Avoid travel and stay indoors.";
    if (severity === 'MEDIUM') return "Moderate weather conditions detected. Stay cautious.";
    return "Weather is stable. No immediate risk.";
};

// @desc    Check alert and fetch weather data
// @route   GET /api/alert?city=Name
exports.checkAlert = async (req, res) => {
    try {
        const queryLat = req.query.lat;
        const queryLon = req.query.lon;
        const city = req.query.city;

        if (!city && (!queryLat || !queryLon)) {
             return res.status(400).json({ message: 'City or coordinates are required' });
        }

        // Fetch data from OpenWeatherMap
        const API_KEY = process.env.WEATHER_API_KEY;
        const weatherUrl = city 
            ? `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
            : `https://api.openweathermap.org/data/2.5/weather?lat=${queryLat}&lon=${queryLon}&units=metric&appid=${API_KEY}`;
        
        let weatherData;
        try {
            const response = await axios.get(weatherUrl);
            weatherData = response.data;
        } catch (error) {
            console.error("Error fetching from weather API:", error.message);
            return res.status(404).json({ message: 'City not found or weather service unavailable.' });
        }

        // Extract required fields
        const lat = weatherData.coord.lat;
        const lon = weatherData.coord.lon;
        const temp = weatherData.main.temp;
        const wind = weatherData.wind.speed;
        
        // OpenWeatherMap returns rain object if there is rain (usually rain.1h)
        const rain = weatherData.rain && weatherData.rain['1h'] ? weatherData.rain['1h'] : 0; 
        
        // Use standardized name from API and remove diacritics (e.g. ā -> a)
        const validCityName = weatherData.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

        const severity = calculateSeverity(temp, wind, rain);
        const message = generateMessage(severity, rain, wind, temp);
        const usersNotified = Math.floor(Math.random() * (5000 - 100 + 1) + 100);

        // Create alert object
        const newAlert = new Alert({
            city: validCityName,
            latitude: lat,
            longitude: lon,
            temperature: temp,
            rain: rain,
            wind: wind,
            severity,
            message,
            usersNotified
        });

        // Save to MongoDB
        await newAlert.save();

        res.status(200).json({
            city: validCityName,
            latitude: lat,
            longitude: lon,
            temperature: temp,
            rain: rain,
            wind: wind,
            severity,
            message,
            usersNotified,
            timestamp: newAlert.timestamp
        });

    } catch (error) {
        console.error("Alert check error: ", error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all alert history
// @route   GET /api/history
exports.getHistory = async (req, res) => {
    try {
        const { city } = req.query;
        let filter = {};
        if (city) {
            filter.city = { $regex: new RegExp(`^${city}$`, 'i') }; 
        }
        const alerts = await Alert.find(filter).sort({ timestamp: -1 });
        res.status(200).json(alerts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};
