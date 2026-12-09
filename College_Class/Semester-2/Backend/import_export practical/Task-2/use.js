const kmInput = document.getElementById("inputBox");
const unitInput = document.getElementById("unitBox");
const btn = document.getElementById("btn");

const mileText = document.getElementById("mileResult");
const cmText = document.getElementById("cmResult");
const feetText = document.getElementById("feetResult");

btn.addEventListener("click", () => {
    const km = Number(kmInput.value);
    const unit = unitInput.value.trim().toLowerCase();

    mileText.textContent = "NaN";
    cmText.textContent = "NaN";
    feetText.textContent = "NaN";

    if (isNaN(km) || km <= 0) {
        alert("Enter a valid KM value");
        return;
    }

    if (unit === "cm") {
        cmText.textContent = (km * 100000);
    }
    else if (unit === "mile" || unit === "miles") {
        mileText.textContent = (km * 0.621371).toFixed(2);
    }
    else if (unit === "feet" || unit === "ft") {
        feetText.textContent = (km * 3280.84).toFixed(2);
    }
    else {
        alert("Unit must be: cm, feet, or mile");
    }
});
