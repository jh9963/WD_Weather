export class Preset{
    static locations = new Map([
        ["New York City", new Preset("New York City", 40.1728, -74.006)],
        ["Los Angeles", new Preset("Los Angeles", 34.0522, -118.2437)],
        ["Mexico City", new Preset("Mexico City", 19.4326, -99.1332)],
        ["Toronto", new Preset("Toronto", 43.6532, -79.3832)]
    ])
    static user_locations = new Map([]);

    // Predefined parameters because there is basically next to no OOP for Javascript, method overloading isn't allowed
    constructor(name = "", latitude = 0, longitude = 0, lastUsed = -1){
        if((latitude < 90 && latitude > -90) && (longitude < 180 && longitude > -180)){
            this.name = name;
            this.latitude = latitude;
            this.longitude = longitude;
            this.lastUsed = lastUsed;
            this.weatherData = null;
        }else{
            console.error("Invalid longitude/latitude!");
        }
    }

    // Need this because when loading from the cache, it doesn't become a Preset defined object but rather just an object literal with the same properties
    static validate(rawPreset){
        if(rawPreset == null)
            return null;

        return Object.assign(new Preset(), rawPreset);
    }

    getCoord(){
        return {"longitude": this.longitude, "latitude": this.latitude};
    }

    updateWeatherData(){
        // this.lastUsed = Date.now();
    }
}