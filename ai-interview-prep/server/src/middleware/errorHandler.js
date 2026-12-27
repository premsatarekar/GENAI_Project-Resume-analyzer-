import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong";

  // Duplicate key (jaise same email dobara register)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    statusCode = 409;
    message = `${field} already exists`;
  }

  // Mongoose schema validation fail
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // Galat format ki MongoDB ID
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}`;
  }

  // Unexpected bug ho to asli message user ko mat dikhao
  if (statusCode === 500 && env.NODE_ENV === "production") {
    message = "Internal server error";
  }

  // Server console me hamesha dikhao taaki debugging ho sake
  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Stack trace sirf development me
    ...(env.NODE_ENV === "development" && { stack: err.stack }),
  });
};