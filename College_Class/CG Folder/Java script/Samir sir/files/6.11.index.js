   var images = [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRh8XQwnZBBU74WWK2UIOcTuaq6iVYaiuu9Hg&s",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQgrZmKpdZTSI-rvuorCH3xe3PeBW_r-1tGtuKExkyMA&s",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGIMZIbJYYJUQmMJSZTblXNNoYoAjV5ssmrg&s",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0aSOOP6gS1-18UPAZGFGuxWc0d9I_muVPQ0P05beAtQ&s",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvoPB3uhzWcQP97WlKYNODOaTDKkiO-RdbVA&s"
    ];

    var currentIndex = 0;
   const displayImage = document.getElementById("displayImage");
    var nextBtn = document.getElementById("nextBtn");

    nextBtn.addEventListener("click", () => {
      currentIndex = (currentIndex + 1) % images.length;
      displayImage.src = images[currentIndex];
    });
