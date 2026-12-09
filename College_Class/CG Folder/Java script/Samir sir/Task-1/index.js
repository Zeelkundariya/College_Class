const nameInput = document.getElementById("nameInput");
const emailInput = document.getElementById("emailInput");
const ageInput = document.getElementById("ageInput");
const addressInput = document.getElementById("addressInput");
const submitBtn = document.getElementById("submitBtn");

submitBtn.addEventListener("click", () => {
  
  const nameValue = nameInput.value;
  const emailValue = emailInput.value;
  const ageValue = ageInput.value;
  const addressValue = addressInput.value; 

  // --- VALIDATION (Same as before) ---
  if (nameValue === "") 
    { alert("Please fill Name"); return; }


  if (emailValue === "")
    { alert("Please fill Email"); return; }


  if (ageValue === "" || ageValue < 1)
     { alert("Please enter a valid Age"); return; }

  if (addressValue === "") 
    { alert("Please fill Address"); return; }


  


  sessionStorage.setItem("savedName", nameValue);
  sessionStorage.setItem("savedEmail", emailValue);
  sessionStorage.setItem("savedAge", ageValue);
  sessionStorage.setItem("savedAddress", addressValue);
  sessionStorage.setItem("savedDate", new Date().toLocaleString());




  console.log("Data saved in Session Storage:");
  console.log("Name:", sessionStorage.getItem("savedName"));
  console.log("Email:", sessionStorage.getItem("savedEmail"));




  submitBtn.style.backgroundColor = "green";
  submitBtn.style.color = "white";
  submitBtn.innerText = "Submitted!";

  alert("Data saved to Session Storage");
});



var email= "abc@gmail.dom";
email = email.split("");

var txt = "@gmail.com";
txt = txt.split(""); // split("") ;-- > individual character index assign

// console.log(txt);
var j =9;
function emailCheck(){
for(let i = email.length-1; i>= ((email.length-1)- (txt.length-1)); -- i){
if(email[i] == txt[j]){
console.log(email[i] + "both are equal" + txt[j]);
-- j;
}
else{
j = 9;
alert("the given email doesn't follow the following format");
return;

}

}
}
emailCheck();




// var name1 = "Man@340s";

// name1 = name1.split("");
// // console.log(name1);



// function nameCheck(){


// name1.forEach(element =>{
//   if(element != '!' && element != '@' && element != '+' && element != '*' && element != '-' && element != '`' );
//   {
//   console.log("the character name is contain special character");
//   }

//   else{
//     console.log("the particular character is a special character" + element);
//   }
// });
// return;
// }

// nameCheck();



var name1 = "Man@340s";
name1 = name1.split("");


function nameCheck(){
name1.forEach(element =>
  {
    if(element != '!'&& element != '@' && element != '+' && element != '*' && element != '-' && element != '`' )
      {
        console.log("the charecter is "+ element);
      }
        else{
            // alert("the name contains special charecter "+ element);
            console.log("the name contains special charecter "+ element);
        }
    });
return;
}
nameCheck();