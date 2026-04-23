const express = require('express');
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt=require("jsonwebtoken");
const app=express();
app.use(express.json());
async function connectDB(){
    try{
        await mongoose.connect();
        console.log("connected to DB");
    } catch (error) {
        console.error("Error connecting to DB:", error);
    }
}
connectDB();
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: { type: String, required: true }
});
const User = mongoose.model("User", userSchema);
app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
    const exist=await userSchema.findOne({email});
    if(exist){
        return res.status(400).json({message:"User already exists"});
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    res.sends("User registered successfully");
    });
    app.listen(3000);    