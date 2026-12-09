document.getElementById('red').addEventListener('click', () => {
    console.log("button clicked");
    localStorage.setItem('color', 'red');
    console.log('color saved:', localStorage.getItem("color"));
    });

document.getElementById('blue').addEventListener('click', () => {
    console.log("button clicked");
    localStorage.setItem('color', 'blue');
    console.log('color saved:', localStorage.getItem('color'));
    });

document.getElementById('green').addEventListener('click', () => {
    console.log("button clicked");
    localStorage.setItem('color', 'green');
    console.log('color saved:', localStorage.getItem('color'));
    });