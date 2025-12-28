const jwt = require("jsonwebtoken");

const JWT_SECRET = "super_secret_key";

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  // 1️⃣ Check if token exists
  if (!authHeader) {
    return res.status(401).json({
      message: "No token provided",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    // 2️⃣ Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // 3️⃣ Attach user info to request
    req.user = decoded;

    // 4️⃣ Continue
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
}

module.exports = authMiddleware;
