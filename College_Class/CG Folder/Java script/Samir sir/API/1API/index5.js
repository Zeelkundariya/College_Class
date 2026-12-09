// input tupe element -> checkbox / radio button
// task -> user -> particular checkbox -> click -> append data 
// element -> input(checkbox/radio) -> 
// checkbox -> event -> window ->event.target.checked -> boolean value -> t/f 

var box = document.querySelector('.box');
console.log(box);

box.addEventListener("change",(event)=>{
    if(event.target.checked)
    {
        fetch("https://real-time-amazon-data.p.rapidapi.com/top-product-reviews?asin=B07ZPKN6YR&country=US&rapidapi-key=87b3f9f3afmsh2db4fe231c0368fp1de84bjsn15edbad7e706")
        .then((response =>response.json()))
        .then((data1)=>{
            data1.data.reviews.forEach(element => {
                console.log(element.review_id);
                console.log(element.review_title);
                console.log(element.review_comment);
                console.log(element.review_start_rating);

            });
        })
    }
    else{
        console.log("element is unchecked");
    }
});