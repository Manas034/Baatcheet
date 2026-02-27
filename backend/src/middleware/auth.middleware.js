import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ENV } from "../lib/env.js";


export const protectRoute = async (req, res, next) => {
  try{
    const token = req.cookies.jwt;
    // console.log("Token from cookie:", token); // Debugging line
    if(!token) return res.status(401).json({message:"Unauthorized - No token provided"});

    const decoded = jwt.verify(token,ENV.JWT_SECRET);
    //verify the token and get the user id from the token payload
    if(!decoded || !decoded.id) return res.status(401).json({message:"Unauthorized - Invalid token"});

    const user = await User.findById(decoded.userId).select("-password");
    //find the user in the database using the id from the token
    if(!user) return res.status(404).json({message:"User not found"});

    req.user = user;//attach the user object to the request, so that we can access it in the controllers
    next();
  } catch(error){
    console.log("Error in protectRoute middleware:",error);
    res.status(500).json({message: "Internal Server error"});
  }
}