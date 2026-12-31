import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import asyncHandler from "express-async-handler";

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;
const token = req.cookies?.token || bearerToken;
  if (!token) {
    const err = new Error("Not authorized, token missing");
    err.statusCode = 401;
    return next(err); 
  }

  try { 
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      const err = new Error("User no longer exists");
      err.statusCode = 401;
      return next(err);   
    } 

    req.user = user;
    next();
  } catch (error) {
    const err = new Error("Token invalid or expired");
    err.statusCode = 401;
    return next(err);
  }
});
