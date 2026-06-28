import jwt from "jsonwebtoken";

// Normal login token (365 days)
export const createLoginToken = (id, tokenVersion) => {
  return jwt.sign({ id, tokenVersion }, process.env.JWT_SECRET, {
    expiresIn: "365d",
  });
};

// Short-lived temp token (default 10 min)
export const createTempToken = (id, expiresIn = "10m") => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn });
};

// Generic token creation function (add this)
export const createToken = (id, tokenVersion, expiresIn = "7d") => {
  return jwt.sign({ id, tokenVersion }, process.env.JWT_SECRET, {
    expiresIn,
  });
};

// Default export for backward compatibility
export default {
  createLoginToken,
  createTempToken,
  createToken
};