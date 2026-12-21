// This script gives appearance changes when pressing the appearance button located in the navbar.

import { DataManager } from "./userDataManager.js";

// Color references
// Dark (DEFAULT, SO CAN REFERENCE VIA CSS VARIABLE DECLARATIONS):
const body_bg_dark = document.documentElement.style.getPropertyValue("--body_bg");
const footer_bg_dark = document.documentElement.style.getPropertyValue("--footer_bg");
const prim_textCol_dark = document.documentElement.style.getPropertyValue("--prim_textCol");
const secondary_textCol_dark = document.documentElement.style.getPropertyValue("--secondary_textCol");
const faded_col_dark = document.documentElement.style.getPropertyValue("--faded_col");
const icon_col_dark = document.documentElement.style.getPropertyValue("--icon_col");
const burger_bg_dark = document.documentElement.style.getPropertyPriority("--burger_bg");
const editor_bg_dark = document.documentElement.style.getPropertyPriority("--editor_bg");

// Light:
const body_bg_light = "rgb(169, 202, 219)";
const footer_bg_light = "rgb(136, 159, 175)";
const prim_textCol_light = "rgb(10, 10, 10)";
const secondary_textCol_light = "rgb(35, 35, 35)";
const faded_col_light = "rgba(68, 68, 68, 0.3)";
const icon_col_light = "rgb(10, 10 , 10)";
const burger_bg_light = "rgb(191, 233, 255)";
const editor_bg_light = "rgba(0, 0, 0, 0.3)";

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
        document.documentElement.style.setProperty("--footer_bg", footer_bg_light);
        document.documentElement.style.setProperty("--prim_textCol", prim_textCol_light);
        document.documentElement.style.setProperty("--secondary_textCol", secondary_textCol_light);
        document.documentElement.style.setProperty("--faded_col", faded_col_light);
        document.documentElement.style.setProperty("--icon_col", icon_col_light);
        document.documentElement.style.setProperty("--burger_bg", burger_bg_light);
        document.documentElement.style.setProperty("--editor_bg", editor_bg_light);
        
        // CSS path d property doesn't work on mobile browsers when I tried it
        // Set icon here for some mobile browsers like IOS not having compatibility with d property in CSS.
        appearance_button.firstElementChild.firstElementChild.setAttribute("d", "M11,5V1h2V5H11Zm6.65,2.75l-1.4-1.4L19.08,3.5l1.4,1.43L17.65,7.75ZM19,13V11h4v2H19Zm0.07,7.48l-2.82-2.83l1.4-1.4l2.85,2.8l-1.43,1.43ZM6.35,7.75L3.53,4.93L4.95,3.5l2.8,2.85l-1.4,1.4ZM6,19h4.5q0.63,0 1.06-0.44T12,17.5t-0.42-1.06T10.53,16H9.25l-0.5-1.2q-0.35-0.82-1.1-1.31T6,13q-1.25,0-2.13,0.88T3,16t0.88,2.13T6,19Zm0,2q-2.07,0-3.54-1.46T1,16t1.46-3.54T6,11q1.5,0 2.74,0.81T10.58,14q1.45,0 2.44,1.07T14,17.65q-0.05,1.43-1.06,2.39T10.5,21H6Zm8-3.35q-0.13-0.5-0.25-0.97T13.5,15.7q1.13-0.47 1.81-1.47T16,12q0-1.65-1.17-2.83T12,8Q10.5,8 9.38,8.98T8.05,11.45q-0.5-0.13-1.03-0.22T6,11Q6.35,8.8 8.06,7.4Q9.78,6 12,6q2.5,0 4.25,1.75T18,12q0,1.92-1.1,3.46T14,17.65ZM12.03,12Z")
        DataManager.setDarkMode(false);
        DataManager.saveCache();
    }else{
        // Dark mode
        document.documentElement.style.setProperty("--body_bg", body_bg_dark);
        document.documentElement.style.setProperty("--footer_bg", footer_bg_dark);
        document.documentElement.style.setProperty("--prim_textCol", prim_textCol_dark);
        document.documentElement.style.setProperty("--secondary_textCol", secondary_textCol_dark);
        document.documentElement.style.setProperty("--faded_col", faded_col_dark);
        document.documentElement.style.setProperty("--icon_col", icon_col_dark);
        document.documentElement.style.setProperty("--burger_bg", burger_bg_dark);
        document.documentElement.style.setProperty("--editor_bg", editor_bg_dark);
        
        // Set icon here as well
        appearance_button.firstElementChild.firstElementChild.setAttribute("d", "M11,5V1h2V5H11Zm6.65,2.75L16.28,6.38l2.8-2.88l1.4,1.43L17.65,7.75ZM19,13V11h4v2H19ZM11,23V19h2v4H11ZM6.35,7.7L3.5,4.93l1.43-1.4L7.75,6.35L6.35,7.7Zm12.7,12.8l-2.77-2.88l1.35-1.35l2.85,2.75L19.05,20.5ZM1,13V11H5v2H1Zm3.93,7.5l-1.4-1.43l2.8-2.8l0.73,0.68l0.72,0.7L4.93,20.5Zm2.82-4.25Q6,14.5 6,12T7.75,7.75T12,6t4.25,1.75T18,12t-1.75,4.25T12,18T7.75,16.25Zm7.08-1.43Q16,13.65 16,12T14.83,9.17T12,8T9.18,9.17T8,12t1.18,2.82T12,16t2.83-1.18ZM12,12Z")
        DataManager.setDarkMode(true);
        DataManager.saveCache();
    }
});

//This should make it so when dark mode is not on, then the page will by default stay on unless pressed again. This implementation is super barebones but I can't think of anything right now that's quick and easy.
if(DataManager.getDarkMode() == false)
    appearance_button.click();