//Handles all data stuff, allows storing and modifying a cache object that is private (probably don't need it to be private for a project like this however)

import {Preset} from './preset.js'

// archived, don't need this at all since changes are saved by interactions.
//When a user leaves
// document.addEventListener("visibilitychange", () => {
//     if(document.visibilityState === 'hidden'){
//         const dm = new DataManager;
//         dm.saveCache();
//     }
// })

export class DataManager{
    static #cache = {
        darkMode: true,
        imperial: false,
        showCoords: false,
        volume: 0.5,    //default
        presets: [],
        currentPreset: null
    }

    //fix: instead of constructor use static which automatically runs when a static class is first evaluated
    static {
        DataManager.loadCache();
    }
    
    // Save
    static saveCache(){
        localStorage.setItem("user-cache", JSON.stringify(DataManager.#cache));
    }

    // Load
    static loadCache(){
        const parsed = JSON.parse(localStorage.getItem("user-cache"));

        if(!parsed)
            console.log("New user, no cache found.");
        else
            DataManager.#cache = parsed;
    }

    // Modify
    static setDarkMode(bool){
        DataManager.#cache.darkMode = bool;
    }

    static getDarkMode(){
        return DataManager.#cache.darkMode;
    }

    static setImperial(bool){
        DataManager.#cache.imperial = bool;
    }

    static getImperial(){
        return DataManager.#cache.imperial;
    }

    static setShowCoords(bool){
        DataManager.#cache.showCoords = bool;
    }

    static getShowCoords(){
        return DataManager.#cache.showCoords;
    }

    static setVolume(value){
        DataManager.#cache.volume = value;
    }

    static getVolume(){
        return DataManager.#cache.volume;
    }

    static removePreset(name){
        if(!Preset.locations.has(name)){
            //This doesn't matter anyways since this.#cache.presets doesn't hold the default locations, it allows for try/catch however
            if(DataManager.#cache.presets.some(p => p.name == name)){
                DataManager.#cache.presets = DataManager.#cache.presets.filter(preset => preset.name != name);    //Deleting a map entry done via filtering it out
                
                if(DataManager.getCurrentPreset().name == name)
                    DataManager.setCurrentPreset(Preset.locations.get("New York City"));    //I have no idea what else to default this to

                alert("Successfully deleted!");
            }
            else
                throw new Error(name + " preset not found!");
        }else{
            throw new Error("Cannot delete a default location!");
        }
    }

    static addPreset(preset){
        const collision = DataManager.#cache.presets.some(p => p.name == preset.name);
        const defaultCollision = Preset.locations.has(preset.name); //Collides with a default preset instead, has() works for keys only but default locations names as a key in their respective map

        if(!collision && !defaultCollision){
            DataManager.#cache.presets.push(preset);
        }
        else{
            if(defaultCollision)
                throw new Error("Cannot overwrite default locations!");

            throw new Error("Preset with identical name exists already!");
        }
    }

    static modifyPreset(proposedPreset){
        
        const collidesWithDefault = Preset.locations.has(proposedPreset.name);
        
        //Cannot modify a default location
        if(!collidesWithDefault){
            DataManager.#cache.presets.forEach((p, i) => {
                if(p.name == proposedPreset.name){
                    proposedPreset.lastUsed = p.lastUsed;
                    proposedPreset.weatherData = p.weatherData;
                    DataManager.#cache.presets[i] = proposedPreset;    //p is only a local variable so have to get the value in the actual array
                    
                    //w/o this current preset would still be the outdated version so the dropdown and saved cache's current preset is still only shows the unupdated version.
                    if(DataManager.#cache.currentPreset.name == proposedPreset.name)
                        DataManager.setCurrentPreset(proposedPreset);
                }
            });
        }
        else{
            throw new Error("Cannot modify default locations!")
        }
    }

    static getPresets(){
        return DataManager.#cache.presets;
    }

    static setCurrentPreset(preset){
        DataManager.#cache.currentPreset = preset;
        preset.lastUsed = Date.now();
    }

    static getCurrentPreset(){
        //Returns the current preset object by validating the the JSON undefined object literal stored in its currentPreset

        //Avoid creating one if its null
        if(DataManager.#cache.currentPreset == null)
            return null;

        DataManager.#cache.currentPreset = Preset.validate(DataManager.#cache.currentPreset);
        return DataManager.#cache.currentPreset;
    }
}
