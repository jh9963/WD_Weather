// This script gives appearance changes when pressing the appearance button located in the navbar.

// Color references
// Dark (DEFAULT, SO CAN REFERENCE VIA CSS VARIABLE DECLARATIONS):
const body_bg_dark = document.documentElement.style.getPropertyValue("--body_bg");
const nav_bg_dark = document.documentElement.style.getPropertyValue("--nav_bg")
const footer_bg_dark = document.documentElement.style.getPropertyValue("--footer_bg");
const prim_textCol_dark = document.documentElement.style.getPropertyValue("--prim_textCol");
const faded_col_dark = document.documentElement.style.getPropertyValue("--faded_col");
// Light:
const body_bg_light = "rgb(178, 200, 211)";
const nav_bg_light = "rgb(136, 160, 173)";
const footer_bg_light = "rgb(152, 172, 184)";
const prim_textCol_light = "black";
const faded_col_light = "rgba(0, 0, 0, 0.3)";

// Declarations
const appearance_button = document.getElementById("appearance_button");

// appearance_button Event Listener
appearance_button.addEventListener("click", () => {
    let isActive = appearance_button.getAttribute("data-active") === "true";    //False at first, after first click it becomes true
    isActive = !isActive; //Invert boolean value
    appearance_button.setAttribute("data-active", isActive);

    // Active = pressed (default is dark so pressed sets it to light)
    if(isActive){
        // Bright mode
        document.documentElement.style.setProperty("--body_bg", body_bg_light);
        document.documentElement.style.setProperty("--nav_bg", nav_bg_light);
        document.documentElement.style.setProperty("--footer_bg", footer_bg_light);
        document.documentElement.style.setProperty("--prim_textCol", prim_textCol_light);
        document.documentElement.style.setProperty("--faded_col", faded_col_light);
    }else{
        // Dark mode
        document.documentElement.style.setProperty("--body_bg", body_bg_dark);
        document.documentElement.style.setProperty("--nav_bg", nav_bg_dark);
        document.documentElement.style.setProperty("--footer_bg", footer_bg_dark);
        document.documentElement.style.setProperty("--prim_textCol", prim_textCol_dark);
        document.documentElement.style.setProperty("--faded_col", faded_col_dark);
    }
});