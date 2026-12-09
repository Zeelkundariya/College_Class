console.log("start");

let count = 1;

const intervalId = setInterval(() => {
  console.log("Count:", count);
  count++;

  if (count > 5) {
    clearInterval(intervalId);
    console.log("Interval stopped");
  }
}, 1000);

console.log("End");

setTimeout(() => {
  console.log("settimeout 2");
}, 1000);    