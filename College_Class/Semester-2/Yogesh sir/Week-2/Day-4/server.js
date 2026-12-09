const express = require('express');
const mongoose = require('mongoose');

const app = express();

const MONGO_URI = 'mongodb://127.0.0.1:27017/mongoAssignment';

const UserSchema = new mongoose.Schema({
    name:{
        type:String,
        minlength:2
    },
    email:{
        type:String,
        required:true,
        lowercase:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
        minlength:6
    }
})

const User=mongoose.model("User",UserSchema);


app.listen(3000, () => {
    console.log(`Server running on port 3000`);
});



