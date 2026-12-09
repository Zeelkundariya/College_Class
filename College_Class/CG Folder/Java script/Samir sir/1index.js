var heading=document.querySelector('h1');


heading.style.color='red';
heading.style.backgroundColor='yellow';

heading.addEventListener('click', function(){
    heading.style.color='blue';
    heading.innerHTML='Good Night';
});


 