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
        imperial: false,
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

    setImperial(bool){
        this.#cache.imperial = bool;
    }

    getImperial(){
        return this.#cache.imperial;
    }

    setShowCoords(bool){
        this.#cache.showCoords = bool;
    }

    getShowCoords(){
        return this.#cache.showCoords;
    }

    removePreset(name){
        if(!Preset.locations.has(name)){
            //This doesn't matter anyways since this.#cache.presets doesn't hold the default locations, it allows for try/catch however
            if(this.#cache.presets.some(p => p.name == name)){
                this.#cache.presets = this.#cache.presets.filter(preset => preset.name != name);    //Deleting a map entry done via filtering it out
                alert("Successfully deleted!")
            }
            else
                throw new Error(name + " preset not found!");
        }else{
            throw new Error("Cannot delete a default location!");
        }
    }

    addPreset(preset){
        const collision = this.#cache.presets.some(p => p.name == preset.name);
        const defaultCollision = Preset.locations.has(preset.name); //Collides with a default preset instead, has() works for keys only but default locations names as a key in their respective map

        if(!collision && !defaultCollision){
            this.#cache.presets.push(preset);
        }
        else{
            if(defaultCollision)
                throw new Error("Cannot overwrite default locations!");

            throw new Error("Preset with identical name exists already!");
        }
    }

    modifyPreset(proposedPreset){
        const defaultCollision = Preset.locations.has(proposedPreset.name);

        if(!defaultCollision){
            this.#cache.presets.forEach((p, i) => {
                if(p.name == proposedPreset.name)
                    this.#cache.presets[i] = proposedPreset;    //p is only a local variable so have to get the value in the actual array
            });
        }
        else{
            throw new Error("Cannot modify default locations!")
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
