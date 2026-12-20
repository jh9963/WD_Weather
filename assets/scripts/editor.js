import { Preset } from './preset.js';
import { DataManager } from './userDataManager.js';

//Handles all functionality for the edit page. Uses class definitions from other files.

const presetDropdown = document.getElementById("field_selectPreset");
const latitude_input = document.getElementById("field_latitude");
const longitude_input = document.getElementById("field_longitude");
const useCelsius_input = document.getElementById("field_useCelsius");
const showCoords_input = document.getElementById("field_showCoords");
const name_input = document.getElementById("field_name");
const savePresetButton = document.getElementById("save_preset_button");
const modifyPresetButton = document.getElementById("modify_preset_button");
const deletePresetButton = document.getElementById("delete_preset_button");
const dm = new DataManager();



// Initialize the checkboxes (for post-loading cache)
updateUI();

// Initialize user custom presets
dm.getPresets().some(p => {
    Preset.user_locations.set(p.name, p);
    presetDropdown.add(new Option(p.name, p.name))
});

// Initialize all default options (major cities around the world)
for(const[name, preset] of Preset.locations){
    presetDropdown.add(new Option(preset.name, preset.name)); //can add new values into this w/ 2nd parameter
}

// Event listener to replace latitude and longitude inputs with preset
presetDropdown.addEventListener("change", (event) => {
    const targetedValue = event.target.value;
    const preset = findPresetInDropdown(targetedValue);

    updateUI();
    dm.setCurrentPreset(preset);
    dm.saveCache();
})

//Checkbox event listeners
useCelsius_input.addEventListener("change", (event) => {
    dm.setUseCelsius(event.currentTarget.checked);
    dm.saveCache();
})

showCoords_input.addEventListener("change", (event) => {
    dm.setShowCoords(event.currentTarget.checked); 
    dm.saveCache();
})

//Preset button event listeners
savePresetButton.addEventListener("click", (event) => {
    try{
        //Can't save a preset if it has the same name
        dm.addPreset(new Preset(name_input.value, latitude_input.value, longitude_input.value));
    }catch(error){
        alert(error);
    }finally{
        dm.saveCache();
    }
})

deletePresetButton.addEventListener("click", (event) => {
    
    dm.debug();
})

function updateUI(){
    showCoords_input.checked = dm.getShowCoords();
    useCelsius_input.checked = dm.getUseCelsius();
    const curPreset = dm.getCurrentPreset();
    if(curPreset != null){
        const curCoord = curPreset.getCoord();
        latitude_input.value = curCoord.latitude;
        longitude_input.value = curCoord.longitude;
        // console.log(curPreset.name);
        // console.log(presetDropdown.value);
        // BUG!, dropdown won't update on page reload to last preset and I can't spend more time focusing on this small bug.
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