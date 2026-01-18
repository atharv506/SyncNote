import jwt from "jsonwebtoken";

const generateToken = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });

  // Cookie configuration for development (localhost)
  res.cookie("jwt", token, {
    httpOnly: true,
    secure: false, // Set to false for localhost development
    sameSite: "lax", // Changed from "None" to "lax" for localhost
    maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days
  });
};

export default generateToken;
    