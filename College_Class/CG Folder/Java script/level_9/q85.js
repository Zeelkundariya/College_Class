for (let i = 1; i <= 10; i++) {
    let arr = `Table of ${i} : `
    for (let j = 1; j <= 10; j++) {
        // arr.push(i*j);
        arr += i*j + " ";
    }
    console.log(arr);
}