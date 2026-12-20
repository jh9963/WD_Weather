import { DataManager } from "./userDataManager.js";
import { Preset } from "./preset.js"
import { UnitConverter } from "./unitConverter.js";

// Initialize references for weather-related elements
const weatherTemp = document.getElementById("weatherTemp");
const weatherLoc = document.getElementById("weatherLoc");
const lastUpdated = document.getElementById("last_updated");
const threshold = 900000;
const checkInterval = 60000;

// Monitor time between each update
updateWeather();
setInterval(updateWeather, checkInterval);

export async function updateWeather(){
    //Updates both weather and UI at the same time
    const cur = DataManager.getCurrentPreset();
    
    if(cur == null){return;}
    const now = Date.now(); //ms since unix epoch
    const passedThreshold = !cur.weatherData?.current || now - cur.lastUsed > threshold;

    // ONLY MAKE A CALL IF THERE IS NO CACHED WEATHER PRESET
    if(passedThreshold){
        try{
            await getWeather(cur);
        }catch(error){
            console.error(error);
        }
    }

    updateWeatherUI();
}

export function updateWeatherUI(){
    //Only update ui elements here
    const cur = DataManager.getCurrentPreset();
    if(!cur?.weatherData?.current){console.log("weather data not found!"); return;}

    let temp = DataManager.getImperial() ? UnitConverter.celsiusToFahrenheit(cur.weatherData.current.temperature_2m) : cur.weatherData.current.temperature_2m;
    let tempUnit = DataManager.getImperial() ? '°F' : cur.weatherData.current_units.temperature_2m;

    weatherTemp.textContent = temp + tempUnit;
    updateShowCoords();
    lastUpdated.textContent = "Last Updated: " + new Date(cur.lastUsed).toLocaleString();

    // Home page only:
    const home = document.getElementById("notInitializedMessage");
    if(home){
        if(!cur){
            home.style.visibility = "visible";
        }else{
            updateSummary(temp + tempUnit);
            home.style.visibility = "hidden";
        }
    }
}

function updateSummary(temp){
    const summary = document.getElementById("summaryParagraph");
    const cur = DataManager.getCurrentPreset();
    let summaryText = '';

    summaryText += `The temperature at ${cur.name} is ${temp}.`;

    summary.textContent = summaryText;
}

export function updateShowCoords(){
    const cur = DataManager.getCurrentPreset();
    if(DataManager.getShowCoords()){
        weatherLoc.textContent = `📍${cur.latitude}° ${cur.longitude}°`;
    }else{
        weatherLoc.textContent = `📍 ${cur.name}`;
    }
}

export async function getWeather(preset){
    // Initialize values
    let temperature_unit = 'celsius';
    let wind_speed_unit = 'kmh'
    let precipitation_unit = 'mm'
    //Convert values to imperial if checkbox calls for it
    // if(DataManager.getImperial()){
    //     temperature_unit = 'fahrenheit';
    //     wind_speed_unit = 'mph';
    //     precipitation_unit = 'inch'
    // }

    // Create parameters for call
    const param = new URLSearchParams({
        latitude: preset.latitude,
        longitude: preset.longitude,
        current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min',
        temperature_unit,
        wind_speed_unit,
        precipitation_unit,
        forecast_days: 1,
        timezone: 'auto'
        // hourly: 'temperature_2m,precipitation_probability',
    })

    // Response
    const url = "https://api.open-meteo.com/v1/forecast?" + param.toString();
    const response = await fetch(url);  //have to use async + await since there is no guarantee that values will be responded instantly

    if(!response.ok){
        throw new Error(`(Open Meteo) Unable to get a response: HTTP ${response.status}`);
    }

    // Update weather data of preset and last used
    const outcome = await response.json();
    preset.weatherData = outcome;
    preset.lastUsed = Date.now();

    // console.log("preset data: " + preset.weatherData);
    DataManager.saveCache();
    return outcome;
}