import { DataManager } from "./userDataManager.js";

const prevButton = document.getElementById("weather_carousel_previous");
const nextButton = document.getElementById("weather_carousel_next");
const weatherVideoSource = document.getElementById("weather_video_source");
const weatherVideo = document.querySelector(".weather_video_player");
const weatherPageBlurb = document.getElementById("weather_page_blurb");
const weatherCarouselTracker = document.getElementById("weather_carousel_tracker");

//Track value
let i = 0;

//Get proper folder path first:
const dir = new URL('../', import.meta.url).href;
let fileRef = 'videos/';

const weathers = [
    {
        file: fileRef + "ClearCompressed.mp4",
        type: "Clear",
        blurb: "Sunny/Clear weather. The video is a static image with some audio (terrible mixing to make it sound like it's looping)."
    },
    {
        file: fileRef + "PartlyCloudyCompressed.mp4",
        type: "Partly Cloudy",
        blurb: "Cloudy weather. The video is a static image with some audio (terrible mixing to make it sound like it's looping)."
    },
    {
        file: fileRef + "OvercastCompressed.mp4",
        type: "Overcast",
        blurb: "Overcast weather. Separate from cloudy weather where the total visibility of the sky is almost 0% due to clouds."
    },
    {
        file: fileRef + "FogCompressed.mp4",
        type: "Fog",
        blurb: "Foggy weather."
    },
    {
        file: fileRef + "RainCompressed.mp4",
        type: "Rain",
        blurb: "Rainy weather. This includes regular precipitation and freezing precipitation. The number next to the icon represents total precipitation that day."
    },
    {
        file: fileRef + "ThunderstormCompressed.mp4",
        type: "Storm",
        blurb: "Stormy weather. This is separate from regular rainy weather."
    },
        {
        file: fileRef + "SnowCompressed.mp4",
        type: "Snow",
        blurb: "Snowy weather. This includes weather patterns ranging from light snow to blizzards."
    },
]

updateWeatherCarousel();

prevButton.addEventListener("click", () => {
    i--;
    if(i < 0)
        i = weathers.length - 1;

    updateWeatherCarousel();
})

nextButton.addEventListener("click", () => {
    i++;
    if(i >= weathers.length)
        i = 0;

    updateWeatherCarousel();
})

function updateWeatherCarousel(){
    const ref = weathers[i];

    weatherVideoSource.src = new URL(ref.file, dir).href;
    weatherVideo.volume = DataManager.getVolume();
    weatherCarouselTracker.textContent = ref.type;
    weatherPageBlurb.textContent = ref.blurb;
    weatherVideo.load();
}