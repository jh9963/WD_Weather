import { DataManager } from "./userDataManager.js";
import { Preset } from "./preset.js"

// Initialize references for weather-related elements
const weatherTemp = document.getElementById("weatherTemp");
const weatherLoc = document.getElementById("weatherLoc");
const threshold = 900;

// Monitor time between each update

export function updateWeather(){
    //Updates both weather and UI at the same time
    const now = Date.now();
    
    if(DataManager.getCurrentPreset())

    getWeather()
    updateWeatherUI()
}

export function updateWeatherUI(){
    //Only update ui elements here
    weatherTemp.textContent;
    weatherLoc.textContent;
}

export async function getWeather(latitude, longitude){
    // Initialize values
    let temperature_unit = 'celsius';
    let wind_speed_unit = 'kmh'
    let precipitation_unit = 'mm'
    //Convert values to imperial if checkbox calls for it
    if(DataManager.getImperial()){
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
    const response = await fetch(url);  //have to use async + await since there is no guarantee that values will be responded instantly

    if(!response.ok){
        throw new Error("(Open Meteo) Unable to get a response: HTTP" + response.status);
    }

    return response.json();
}