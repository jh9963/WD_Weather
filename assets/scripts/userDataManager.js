//Handles all data stuff, allows storing and modifying a cache object that is private (probably don't need it to be private for a project like this however)

import {Preset} from './preset.js'

//When a user leaves
// document.addEventListener("visibilitychange", () => {
//     if(document.visibilityState === 'hidden'){
//         const dm = new DataManager;
//         dm.saveCache();
//     }
// })

export class DataManager{
    #cache = {
        darkMode: false,
        useCelsius: false,
        showCoords: false,
        presets: [],
        currentPreset: null
    }

    constructor(){
        this.loadCache();
    }
    
    // Save
    saveCache(){
        localStorage.setItem("user-cache", JSON.stringify(this.#cache));
    }

    // Load
    loadCache(){
        const parsed = JSON.parse(localStorage.getItem("user-cache"));

        if(!parsed)
            console.log("New user, no cache found.");
        else
            this.#cache = parsed;
    }

    // Modify
    setDarkMode(bool){
        this.#cache.darkMode = bool;
    }

    getDarkMode(){
        return this.#cache.darkMode;
    }

    setUseCelsius(bool){
        this.#cache.useCelsius = bool;
    }

    getUseCelsius(){
        return this.#cache.useCelsius;
    }

    setShowCoords(bool){
        this.#cache.showCoords = bool;
    }

    getShowCoords(){
        return this.#cache.showCoords;
    }

    removePreset(name){
        this.#cache.presets.filter(preset => preset.name != name);
    }

    addPreset(preset){
        const collision = this.#cache.presets.some(p => p.name == preset.name);

        if(!collision){
            this.#cache.presets.push(preset);
        }else{
            console.error("Preset with identical name exists already!")
        }
    }

    getPresets(){
        return this.#cache.presets;
    }

    setCurrentPreset(preset){
        this.#cache.currentPreset = preset;
    }

    getCurrentPreset(){
        return Preset.validate(this.#cache.currentPreset);
    }

    debug(){
        console.log(this.#cache.useCelsius);
    }
}
