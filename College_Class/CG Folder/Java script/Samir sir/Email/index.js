const form = document.getElementById('signupForm');
const submitBtn = document.getElementById('submitBtn');
const inputs = [
  document.getElementById('name'),
  document.getElementById('email'),
  document.getElementById('password'),
  document.getElementById('address')
];

// --- 1. Email Check Function ---
function checkGmail(email) {
  const target = "@gmail.com";
  const emailLength = email.length;
  const targetLength = target.length;

  if (emailLength < targetLength)
    return false;

  for (let i = 0; i < targetLength; i++) {
    if (email[emailLength - targetLength + i] !== target[i]) {
      return false;
    }
  }
  return true;
}

// --- 2. Name Check Function (Fixed) ---
function checkName(nameValue) {
  // Convert string to array not strictly necessary, but sticking to your style:
  const nameArr = nameValue.split(""); 
  
  // We use a standard FOR loop so we can 'return false' to stop immediately
  for (let i = 0; i < nameArr.length; i++) {
    const element = nameArr[i];
    
    // Check for special characters you want to forbid
    // Note: This logic means "If it is NOT a space, AND NOT a dot..."
    // If the character is '@', the condition becomes false, checks the 'else', and returns false.
    if (element !== "." && element !== "-" && element !== "," && element !== "@") {
        // Character is valid (it's not one of the forbidden ones)
        // continue checking...
    } else {
        alert("The name contains a special character: " + element);
        return false; // Stop the function and return false
    }
  }
  return true; // All characters passed
}


// --- 3. Form Submission ---
form.addEventListener('submit', function(event) {
  event.preventDefault();

  let allFilled = true;

  // Check if inputs are empty
  inputs.forEach(input => {
    if (input.value.trim() === "") {
      input.classList.add('error');
      allFilled = false;
    } else {
      input.classList.remove('error');
    }
  });

  if (allFilled) {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const address = document.getElementById('address').value;

    // A. Validate Name
    if (!checkName(name)) {
        return; // Stop if name is bad
    }

    // B. Validate Email
    if (checkGmail(email)) {
      // Email is good, continue
    } else {
      alert("Email is Not Valid (must end with @gmail.com)");
      return; 
    }

    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("Address:", address);

    // FIX: Added backticks (`) for template literal
    alert(
      `Form Submitted Successfully!\n\nName: ${name}\nEmail: ${email}\nPassword: ${password}\nAddress: ${address}`
    );

  } else {
    submitBtn.classList.remove('valid-btn');
    alert("Please fill in all fields!");
  }
});