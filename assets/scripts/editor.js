import {Preset} from './preset.js';

//Handles all functionality for the edit page. Uses class definitions from other files.

const presetDropdown = document.getElementById("field_selectPreset");
const latitude_input = document.getElementById("field_latitude");
const longitude_input = document.getElementById("field_longitude");

// Initialize user custom presets

// Initialize all default options (major cities around the world)
for(const[name, preset] of Preset.locations){
    presetDropdown.add(new Option(preset.name, name)); //can add new values into this w/ 2nd parameter
}

// Event listener to replace latitude and longitude inputs with preset
presetDropdown.addEventListener("change", (event) => {
    const preset = Preset.locations.get(event.target.value);

    latitude_input.value = preset.latitude;
    longitude_input.value = preset.longitude;
})