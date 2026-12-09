const form = document.getElementById("userForm");
const fname = document.getElementById("fname");
const lname = document.getElementById("lname");
let h2 = document.getElementById("h2");
form.addEventListener("submit", (e) => { 
    e.preventDefault();
    console.log(fname.value);
    console.log(lname.value);
    h2.innerText = `${fname.value} ${lname.value}`;
})