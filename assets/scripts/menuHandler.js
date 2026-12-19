// This script provides functionality for burger menu in nav bar

// Declarations
const burger_button = document.getElementById("burger_menu_button");
const burger_menu = document.getElementById("burger_menu_overlay");
const burger_menu_closer = document.getElementById("burger_menu_closer");

burger_button.addEventListener("click", () => {
    let isActive = burger_button.getAttribute("data-active") === "true";
    isActive = !isActive; //Invert boolean value
    burger_button.setAttribute("data-active", isActive);   
    //
    if(isActive){
        //Open burger menu
        burger_menu.style.visibility = "visible";
    }else{
        burger_menu.style.visibility = "hidden";
    }
});

burger_menu_closer.addEventListener("click", () => {
    burger_menu.style.visibility = "hidden";
    burger_button.setAttribute("data-active", false);
})