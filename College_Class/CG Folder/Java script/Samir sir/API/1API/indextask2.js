var input = document.querySelector(".txt");
var btn = document.querySelector(".btn");
var p = document.querySelector("p");

function displayData() {
    var value = input.value.trim();

    try {
        // if (value.length !== 1) {
        //     throw "Input must be a single character.";
        // }

        if (value >= 'a' && value <= 'z') {
            p.textContent = value;
            p.style.color = "green";
        }
        else if (value >= 'A' && value <= 'Z') {
            throw "Capital alphabets are not allowed.";
        }
        else {
            throw "Invalid input.";
        }
    } 
    catch (error) {
        console.log(error);
        p.textContent = error;
        p.style.color = "red";
    }
    finally {
        input.value = "";
    }
}

btn.addEventListener("click", displayData);
