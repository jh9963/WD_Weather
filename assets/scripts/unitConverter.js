export class UnitConverter{
    static fahrenheitToCelsius(f){
        return ((f - 32) * 1.8).toFixed(1);
    }
    static celsiusToFahrenheit(c){
        return ((c * 1.8) + 32).toFixed(1);
    }
}