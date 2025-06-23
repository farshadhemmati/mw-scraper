type ErrorResponse = {
  status: number;
  message: string;
  details: string;
};

export const ERROR_RESPONSES: Record<string, ErrorResponse> = {
  BAD_REQUEST: {
    status: 400,
    message: "Bad request",
    details:
      "The request could not be understood or was missing required parameters.",
  },
  ROUTE_NOT_FOUND: {
    status: 404,
    message: "Route not found",
    details: "The requested endpoint does not exist or is not implemented.",
  },
  USER_NOT_FOUND: {
    status: 404,
    message: "User not found",
    details: "The specified user could not be found in the database.",
  },
  RESOURCE_NOT_FOUND: {
    status: 404,
    message: "Resource not found",
    details: "The requested resource could not be found.",
  },
  UNAUTHORIZED: {
    status: 401,
    message: "Unauthorized access",
    details: "You do not have permission to access this resource.",
  },
  FORBIDDEN: {
    status: 403,
    message: "Forbidden",
    details: "You are not allowed to perform this action.",
  },
  INTERNAL_SERVER_ERROR: {
    status: 500,
    message: "Internal server error",
    details: "An unexpected error occurred on the server.",
  },
  USER_ALREADY_EXISTS: {
    status: 409,
    message: "User already exists",
    details: "A user with this email address already exists.",
  },
  INVALID_CREDENTIALS: {
    status: 401,
    message: "Invalid credentials",
    details: "The provided email or password is incorrect.",
  },
  INVALID_TOKEN: {
    status: 401,
    message: "Invalid token",
    details: "The provided authentication token is invalid or expired.",
  },
};
