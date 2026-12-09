const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 300;
app.use(express.json());

// ======================== connect to mongoose

mongoose.connect("mongodb://localhost:27017/Flipkart")   // make sure that the mongodb is running & url is correct
.then(()=> console.log("MongoDB connected successfully"))
.catch((error)=> console.log("MongoDB connection failed :- " , error))


// empty schema (ony for fetching)
const userSchema = new mongoose.Schema({});


// collection name   (we can say that model = collection)
const user = mongoose.model("users",userSchema);  // here user is collection name that has been in server && userSchema is the schema means blueprint of our data


app.get("/", (req, res) => {
  res.send("Express server is running on 3000 port");
});

app.get("/users", async (req,res)=>{
    try{
        // 1. fetch all users from database
        const data = await user.find({});
        res.json(data);
    }
    catch(error){
        res.status(500).json({error : error.message})
    }
})

app.listen(3000, () => {
  console.log("Server started on port 3000");
});