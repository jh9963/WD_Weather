import { DataManager } from "./userDataManager";

// Initialize references for weather-related elements

// Monitor time between each update


export async function getWeather(latitude, longitude){
    const dm = new DataManager();

    // Initialize values
    let temperature_unit = 'celsius';
    let wind_speed_unit = 'kmh'
    let precipitation_unit = 'mm'
    //Convert values to imperial if checkbox calls for it
    if(dm.getImperial){
        temperature_unit = 'fahrenheit';
        wind_speed_unit = 'mph';
        precipitation_unit = 'inch'
    }

    // Create parameters for call
    const param = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min',
        temperature_unit: temperature_unit,
        wind_speed_unit: wind_speed_unit,
        precipitation_unit: precipitation_unit,
        forecast_days: 0,
        timezone: 'auto'
        // hourly: 'temperature_2m,precipitation_probability',
    })

    // Response
    const url = `https://open-meteo.com{params}`;
    const response = await fetch(url);

    if(!response.ok){
        throw new Error("(Open Meteo) Unable to get a response: HTTP" + response.status);
    }

    return response.json();
}