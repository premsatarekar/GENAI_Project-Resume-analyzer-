import { ApiError } from '../utils/ApiError.js';

// source: 'body' (default) ya 'params'
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    // Body na aaye to undefined hota hai, use khaali object maano
    const input = req[source] ?? {};
    const result = schema.safeParse(input);

    if (!result.success) {
      // Saare errors ek line me jod do: "email: Invalid email, password: Too short"
      const message = result.error.issues
        .map((issue) =>
          issue.path.length > 0
            ? `${issue.path.join('.')}: ${issue.message}`
            : issue.message
        )
        .join(', ');
      return next(new ApiError(400, message));
    }

    // Body me extra fields hata do. Params ko jaisa hai waisa rehne do
    if (source === 'body') {
      req.body = result.data;
    }

    next();
  };
