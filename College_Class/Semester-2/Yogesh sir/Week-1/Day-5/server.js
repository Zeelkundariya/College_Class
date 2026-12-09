const express = require("express")
const app = express();
const mongoose = require("mongoose")

app.use(express.json());

mongoose.connect("mongodb://localhost:27017/Day5Lab2")
    .then(() => console.log("MongoDB connected sucessfully"))
    .catch((error) => console.log("mongodb connection failed", error))

const userSchema = new mongoose.Schema({
    _id:Number,
    name:String,
    city:String,
    membership:String
})
const User = mongoose.model("user", userSchema)

app.post('/adduser', async (req, res) => {
    try {
        const user = new User(req.body);
        await user.save();
        res.send("data created")
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    };
})

app.post('/addusers', async (req, res) => {
    try {
        const users= await User.insertMany(req.body); 
        res.send("data created")
    }
    catch (err) {
        res.status(400).json({ message: err.message }); 
    };
})
 
app.get("/users", async(req, res) => {
    const alluser =await User.find();
    res.status(200).json(alluser)
})
app.get("/user/:id", async(req, res) => {
    const id=Number(req.params.id);
    const userData = await User.findById(id)
    res.status(200).json(userData)

})
app.get("/", (req, res) => {
    res.send("server is working");
})

app.listen(3000, () => {
    console.log("server started on port 3000");

})
