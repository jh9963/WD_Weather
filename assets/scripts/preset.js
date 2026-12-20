export class Preset{
    static locations = new Map([
        ["nyc", new Preset("New York City", 40.1728, -74.006)],
        ["la", new Preset("Los Angeles", 34.0522, -118.2437)],
        ["mex_city", new Preset("Mexico City", 19.4326, -99.1332)],
        ["toronto", new Preset("Toronto", 43.6532, -79.3832)]
    ])

    constructor(name, latitude, longitude){
        if((latitude < 90 && latitude > -90) && (longitude < 180 && longitude > -180)){
            this.name = name;
            this.latitude = latitude;
            this.longitude = longitude;
        }else{
            console.error("Invalid longitude/latitude!");
        }
    }
}