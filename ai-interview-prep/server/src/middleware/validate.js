import { ApiError } from "../utils/ApiError.js";

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    // Saare errors ek line me jod do: "email: Invalid email, password: Too short"
    const message = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join(", ");
    return next(new ApiError(400, message));
  }

  req.body = result.data;
  next();
};