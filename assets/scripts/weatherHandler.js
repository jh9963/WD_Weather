import { DataManager } from "./userDataManager.js";
import { Preset } from "./preset.js"
import { UnitConverter } from "./unitConverter.js";

// Initialize references for weather-related elements
const weatherTemp = document.getElementById("weatherTemp");
const weatherLoc = document.getElementById("weatherLoc");
const lastUpdated = document.getElementById("last_updated");
const weatherInfo = document.getElementById("weatherInfo");
const weatherVideoSource = document.getElementById("weather_video_source");
const weatherVideo = document.querySelector(".weather_video_player");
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
    let highTemp = DataManager.getImperial() ? UnitConverter.celsiusToFahrenheit(cur.weatherData.daily.temperature_2m_max) : cur.weatherData.daily.temperature_2m_max;
    let lowTemp = DataManager.getImperial() ? UnitConverter.celsiusToFahrenheit(cur.weatherData.daily.temperature_2m_min) : cur.weatherData.daily.temperature_2m_min;
    let tempUnit = DataManager.getImperial() ? '°F' : cur.weatherData.current_units.temperature_2m;

    let precipitationUnit = DataManager.getImperial() ? 'in' : cur.weatherData.precipitation_unit;
    weatherTemp.textContent = temp + tempUnit;
    updateShowCoords();
    lastUpdated.textContent = "Last Updated: " + new Date(cur.lastUsed).toLocaleString();
    const currentWeatherType = setWeatherCode(cur.weatherData, precipitationUnit);

    // Home page only:
    const home = document.getElementById("notInitializedMessage");
    if(home){
        if(!cur){
            home.style.visibility = "visible";
        }else{
            updateSummary(temp + tempUnit, highTemp + tempUnit, lowTemp + tempUnit, currentWeatherType);
            home.style.visibility = "hidden";
        }
    }
}

function updateSummary(temp, high, low, weatherType){
    const summary = document.getElementById("summaryParagraph");
    const cur = DataManager.getCurrentPreset();
    const precipitation = document.getElementById("weatherCondition");
    let summaryText = '';

    summaryText += `The temperature at ${cur.name} currently is ${temp}. `;
    summaryText += `The highest temperature is recorded at ${high} and the lowest at ${low}. `
    summaryText += `Today it will be ${weatherType}. `
    if(precipitation){
        summaryText += `The measured precipitation of today's weather is ${precipitation.textContent}. `
    }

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

    //archived, just use celsius the entire time and convert using unitConverter.js to save on calls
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
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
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

function setWeatherCode(weather, precipitationUnit){
    const code = weather.current.weather_code;

    //Elements to add
    const svgNS = "http://www.w3.org/2000/svg"; //Gemini proposed fix to SVG not working
    const newIcon = document.createElementNS(svgNS, 'svg');
    const path = document.createElementNS(svgNS, 'path');

    //If rain/snow record its numbers
    const condition = document.createElement('p');
    condition.id = "weatherCondition";
    
    //Return value
    let weatherType = '';

    //Attributes
    newIcon.setAttribute("viewBox", "0 0 24 24");
    newIcon.setAttribute("preserveAspectRatio", "xMidYMid meet");

    //Assembling
    weatherInfo.innerHTML = ''; //delete everything
    weatherInfo.append(newIcon);
    newIcon.append(path);

    switch(true){
        case code == 0:
            //Clear sky
            path.setAttribute("d", "M11,5V1h2V5H11Zm6.65,2.75L16.28,6.38l2.8-2.88l1.4,1.43L17.65,7.75ZM19,13V11h4v2H19ZM11,23V19h2v4H11ZM6.35,7.7L3.5,4.93l1.43-1.4L7.75,6.35L6.35,7.7Zm12.7,12.8l-2.77-2.88l1.35-1.35l2.85,2.75L19.05,20.5ZM1,13V11H5v2H1Zm3.93,7.5l-1.4-1.43l2.8-2.8l0.73,0.68l0.72,0.7L4.93,20.5Zm2.82-4.25Q6,14.5 6,12T7.75,7.75T12,6t4.25,1.75T18,12t-1.75,4.25T12,18T7.75,16.25Zm7.08-1.43Q16,13.65 16,12T14.83,9.17T12,8T9.18,9.17T8,12t1.18,2.82T12,16t2.83-1.18ZM12,12Z");
            path.setAttribute("alt", "sunny/clear sky icon");
            weatherType = "clear";
            weatherVideoSource.src = "/assets/videos/ClearCompressed.mp4";
            weatherVideo.load();
            break;
        case (code > 0 && code <=  2):
            //Partly Cloudy
            path.setAttribute("d", "M11,5V1h2V5H11Zm6.65,2.75l-1.4-1.4L19.08,3.5l1.4,1.43L17.65,7.75ZM19,13V11h4v2H19Zm0.07,7.48l-2.82-2.83l1.4-1.4l2.85,2.8l-1.43,1.43ZM6.35,7.75L3.53,4.93L4.95,3.5l2.8,2.85l-1.4,1.4ZM6,19h4.5q0.63,0 1.06-0.44T12,17.5t-0.42-1.06T10.53,16H9.25l-0.5-1.2q-0.35-0.82-1.1-1.31T6,13q-1.25,0-2.13,0.88T3,16t0.88,2.13T6,19Zm0,2q-2.07,0-3.54-1.46T1,16t1.46-3.54T6,11q1.5,0 2.74,0.81T10.58,14q1.45,0 2.44,1.07T14,17.65q-0.05,1.43-1.06,2.39T10.5,21H6Zm8-3.35q-0.13-0.5-0.25-0.97T13.5,15.7q1.13-0.47 1.81-1.47T16,12q0-1.65-1.17-2.83T12,8Q10.5,8 9.38,8.98T8.05,11.45q-0.5-0.13-1.03-0.22T6,11Q6.35,8.8 8.06,7.4Q9.78,6 12,6q2.5,0 4.25,1.75T18,12q0,1.92-1.1,3.46T14,17.65ZM12.03,12Z");
            path.setAttribute("alt", "sun obscured by clouds sky icon")
            weatherType = "cloudy";
            weatherVideoSource.src = "/assets/videos/PartlyCloudyCompressed.mp4"
            weatherVideo.load();
            break;
        case code == 3:
            //Overcast
            path.setAttribute("d", "M6.5,20q-2.27,0-3.89-1.57T1,14.58q0-1.95 1.18-3.47T5.25,9.15q0.63-2.3 2.5-3.72T12,4q2.93,0 4.96,2.04T19,11q1.73,0.2 2.86,1.49T23,15.5q0,1.88-1.31,3.19T18.5,20H6.5Zm0-2h12q1.05,0 1.78-0.73T21,15.5t-0.72-1.78T18.5,13H17V11q0-2.08-1.46-3.54T12,6Q9.93,6 8.46,7.46T7,11H6.5q-1.45,0-2.47,1.02T3,14.5t1.03,2.48T6.5,18ZM12,12Z");
            path.setAttribute("alt", "cloudy overcast icon")
            weatherType = "overcast";
            weatherVideoSource.src = "/assets/videos/OvercastCompressed.mp4"
            weatherVideo.load();
            break;
        case (code == 45 || code == 48):
            //Fog
            path.setAttribute("d", "M18,19q-0.43,0-0.71-0.29Q17,18.43 17,18t0.29-0.71T18,17t0.71,0.29T19,18t-0.29,0.71T18,19ZM7,22q-0.42,0-0.71-0.29Q6,21.43 6,21t0.29-0.71T7,20t0.71,0.29T8,21T7.71,21.71T7,22ZM6,19q-0.42,0-0.71-0.29Q5,18.43 5,18t0.29-0.71T6,17h9q0.43,0 0.71,0.29T16,18t-0.29,0.71T15,19H6Zm4,3q-0.42,0-0.71-0.29Q9,21.43 9,21t0.29-0.71Q9.58,20 10,20h7q0.43,0 0.71,0.29T18,21t-0.29,0.71T17,22H10ZM7.5,16q-2.27,0-3.89-1.61T2,10.5Q2,8.42 3.38,6.88q1.38-1.55 3.4-1.82q0.8-1.43 2.19-2.24T12,2q2.25,0 3.91,1.44t2.01,3.59q1.73,0.15 2.9,1.43Q22,9.73 22,11.5q0,1.88-1.31,3.19T17.5,16H7.5Zm0-2h10q1.05,0 1.78-0.73T20,11.5T19.28,9.73T17.5,9H16V8q0-1.65-1.17-2.82T12,4Q10.8,4 9.81,4.65Q8.83,5.3 8.33,6.4L8.08,7H7.45Q6.03,7.05 5.01,8.06T4,10.5q0,1.45 1.03,2.47T7.5,14ZM12,9Z")
            path.setAttribute("alt", "fog cloud icon")
            weatherType = "foggy";
            weatherVideoSource.src = "/assets/videos/FogCompressed.mp4"
            weatherVideo.load();
            break;
        case (code >= 51 && code <= 55) || (code >= 61 && code <= 65) || (code >= 80 && code <= 82):
            //Rain
            path.setAttribute("d", "M13.95,21.9q-0.38,0.2-0.76,0.06q-0.39-0.14-0.59-0.51l-1.5-3q-0.2-0.38-0.06-0.76t0.51-0.59t0.76-0.06t0.59,0.51l1.5,3q0.2,0.38 0.06,0.76T13.95,21.9Zm6,0q-0.38,0.2-0.76,0.06q-0.39-0.14-0.59-0.51l-1.5-3q-0.2-0.38-0.06-0.76t0.51-0.59t0.76-0.06t0.59,0.51l1.5,3q0.2,0.38 0.06,0.76T19.95,21.9Zm-12,0q-0.38,0.2-0.76,0.06Q6.8,21.83 6.6,21.45l-1.5-3q-0.2-0.38-0.06-0.76T5.55,17.1t0.76-0.06T6.9,17.55l1.5,3q0.2,0.38 0.06,0.76T7.95,21.9ZM7.5,16q-2.27,0-3.89-1.61T2,10.5Q2,8.42 3.38,6.88q1.38-1.55 3.4-1.82q0.8-1.43 2.19-2.24T12,2q2.25,0 3.91,1.44t2.01,3.59q1.73,0.15 2.9,1.43Q22,9.73 22,11.5q0,1.88-1.31,3.19T17.5,16H7.5Zm0-2h10q1.05,0 1.78-0.73T20,11.5T19.28,9.73T17.5,9H16V8q0-1.65-1.17-2.82T12,4Q10.8,4 9.81,4.65Q8.83,5.3 8.33,6.4L8.08,7H7.45Q6.03,7.05 5.01,8.06T4,10.5q0,1.45 1.03,2.47T7.5,14ZM12,9Z")
            path.setAttribute("alt", "rain cloud icon")
            condition.textContent = weather.daily.precipitation_sum + precipitationUnit;
            weatherInfo.append(condition);
            weatherType = "raining"
            weatherVideoSource.src = "/assets/videos/RainCompressed.mp4";
            weatherVideo.load();
            break;
        case (code >= 71 && code <= 86) || (code == 56 || code == 57) || (code == 66 || code == 67):
            //Snow
            path.setAttribute("d", "M5.61,18.64q-0.36-0.36-0.36-0.89t0.36-0.89T6.5,16.5t0.89,0.36t0.36,0.89T7.39,18.64T6.5,19T5.61,18.64Zm3,3q-0.36-0.36-0.36-0.89t0.36-0.89T9.5,19.5t0.89,0.36t0.36,0.89t-0.36,0.89T9.5,22T8.61,21.64Zm3-3q-0.36-0.36-0.36-0.89t0.36-0.89T12.5,16.5q0.53,0 0.89,0.36t0.36,0.89t-0.36,0.89T12.5,19t-0.89-0.36Zm6,0q-0.36-0.36-0.36-0.89t0.36-0.89T18.5,16.5q0.53,0 0.89,0.36t0.36,0.89t-0.36,0.89T18.5,19q-0.52,0-0.89-0.36Zm-3,3q-0.36-0.36-0.36-0.89t0.36-0.89T15.5,19.5q0.53,0 0.89,0.36t0.36,0.89t-0.36,0.89Q16.03,22 15.5,22q-0.52,0-0.89-0.36ZM7.5,15q-2.27,0-3.89-1.61T2,9.5Q2,7.43 3.38,5.88t3.4-1.83q0.8-1.42 2.19-2.24T12,1q2.25,0 3.91,1.44t2.01,3.59q1.73,0.15 2.9,1.43Q22,8.73 22,10.5q0,1.88-1.31,3.19T17.5,15H7.5Zm0-2h10q1.05,0 1.78-0.73T20,10.5T19.28,8.73T17.5,8H16V7q0-1.65-1.17-2.83T12,3Q10.8,3 9.81,3.65Q8.83,4.3 8.33,5.4L8.08,6H7.45Q6.03,6.05 5.01,7.06T4,9.5q0,1.45 1.03,2.47T7.5,13ZM12,10.5Z");
            path.setAttribute("alt", "snowing cloud icon")
            weatherType = "snowing";
            weatherVideoSource.src = "/assets/videos/SnowCompressed.mp4";
            weatherVideo.load();
            break;
        case code >= 95:
            //Thunderstorm
            path.setAttribute("d", "M7.5,23l0.9-2.5H6.5L7.75,17h2.5L9.18,19.5h2.07L8.5,23h-1Zm6.75-1l0.7-2H13l1.08-3h2.5L15.7,19h2.05l-2.5,3h-1ZM7.5,16q-2.27,0-3.89-1.61T2,10.5Q2,8.42 3.38,6.88q1.38-1.55 3.4-1.82q0.8-1.43 2.19-2.24T12,2q2.25,0 3.91,1.44t2.01,3.59q1.73,0.15 2.9,1.43Q22,9.73 22,11.5q0,1.88-1.31,3.19T17.5,16H7.5Zm0-2h10q1.05,0 1.78-0.73T20,11.5T19.28,9.73T17.5,9H16V8q0-1.65-1.17-2.82T12,4Q10.8,4 9.81,4.65Q8.83,5.3 8.33,6.4L8.08,7H7.45Q6.03,7.05 5.01,8.06T4,10.5q0,1.45 1.03,2.47T7.5,14ZM12,9Z")
            path.setAttribute("alt", "thunderstorm icon")
            weatherType = "stormy";
            weatherVideoSource.src = "/assets/videos/ThunderstormCompressed.mp4";
            weatherVideo.load();
            break;
    }
    return weatherType;
}