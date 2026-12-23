import { Preset } from './preset.js';
import { DataManager } from './userDataManager.js';
import { updateWeatherUI, updateShowCoords, updateWeather, updateVideoVolume } from './weatherHandler.js';

//Handles all functionality for the edit page. Uses class definitions from other files.

const presetDropdown = document.getElementById("field_selectPreset");
const latitude_input = document.getElementById("field_latitude");
const longitude_input = document.getElementById("field_longitude");
const imperials_input = document.getElementById("field_imperial");
const showCoords_input = document.getElementById("field_showCoords");
const name_input = document.getElementById("field_name");
const soundSlider = document.getElementById("field_soundSlider");
const soundLabel = document.getElementById("sound_label");
const savePresetButton = document.getElementById("save_preset_button");
const modifyPresetButton = document.getElementById("modify_preset_button");
const deletePresetButton = document.getElementById("delete_preset_button");

//Initialize all dropdown presets
initializeDropdown();

// Initialize the checkboxes (for post-loading cache)
updateUI();

// Event listener to replace latitude and longitude inputs with preset
presetDropdown.addEventListener("change", (event) => {
    const targetedValue = event.target.value;
    const preset = findPresetInDropdown(targetedValue);

    DataManager.setCurrentPreset(preset);
    updateUI();
    updateWeather();
    DataManager.saveCache();
})

//Checkbox event listeners
imperials_input.addEventListener("change", (event) => {
    DataManager.setImperial(event.currentTarget.checked);
    DataManager.saveCache();

    updateWeatherUI();
})

showCoords_input.addEventListener("change", (event) => {
    DataManager.setShowCoords(event.currentTarget.checked); 
    DataManager.saveCache();

    updateShowCoords();
})

//Preset button event listeners
savePresetButton.addEventListener("click", () => {
    const adding = new Preset(name_input.value, latitude_input.value, longitude_input.value);
    try{
        //Can't save a preset if it has the same name
        DataManager.addPreset(adding);
    }catch(error){
        alert(error);
    }finally{
        DataManager.saveCache();
        initializeDropdown();
    }
})

deletePresetButton.addEventListener("click", () => {
    try{
        DataManager.removePreset(name_input.value);
    }catch(error){
        alert(error);
    }finally{
        DataManager.saveCache();
        initializeDropdown();
        updateUI();
    }
})

modifyPresetButton.addEventListener("click", () => {
    try{
        DataManager.modifyPreset(new Preset(name_input.value, latitude_input.value, longitude_input.value));
        initializeDropdown();
    }catch(error){
        alert(error);
    }finally{
        DataManager.saveCache();
        updateUI();
    }
})

soundSlider.addEventListener("change", (event) => {
    const amt = event.target.value;
    DataManager.setVolume(amt/100);
    soundLabel.textContent = `Audio Level (${amt})`;
    updateVideoVolume();
    DataManager.saveCache();
})

function updateUI(){
    showCoords_input.checked = DataManager.getShowCoords();
    imperials_input.checked = DataManager.getImperial();

    soundSlider.value = DataManager.getVolume() * 100;
    soundLabel.textContent = `Audio Level (${soundSlider.value})`;

    const curPreset = DataManager.getCurrentPreset();
    if(curPreset != null){
        const curCoord = curPreset.getCoord();
        latitude_input.value = curCoord.latitude;
        longitude_input.value = curCoord.longitude;
        presetDropdown.value = curPreset.name;
    }
}

function findPresetInDropdown(p){
    let preset = Preset.locations.get(p);
    
    if(preset == null){
        preset = Preset.user_locations.get(p);
    }

    return preset;
}

function initializeDropdown(){
    // Clear remaining elements
    presetDropdown.innerHTML = '';

    // Initialize user custom presets
    Preset.user_locations.clear();
    DataManager.getPresets().some(p => {
        Preset.user_locations.set(p.name, p);
        presetDropdown.add(new Option(p.name, p.name))
    });

    // Initialize all default options (major cities around the world)
    for(const[name, preset] of Preset.locations){
        presetDropdown.add(new Option(preset.name, preset.name)); //can add new values into this w/ 2nd parameter
    }
}