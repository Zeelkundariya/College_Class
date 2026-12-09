var btn = document.querySelector(".btn");


function  loadData(){
    fetch("https://facebook-scraper3.p.rapidapi.com/profile/photos?profile_id=100057864828042&rapidapi-key=87b3f9f3afmsh2db4fe231c0368fp1de84bjsn15edbad7e706")
    .then((response)=> response.json())
    .then((data)=>{
        console.log(data);
    })
}

btn.addEventListener("click", loadData);