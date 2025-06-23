type ErrorResponse = {
	status: number;
	message: string;
	details: string;
};

export const ERROR_RESPONSES: Record<string, ErrorResponse> = {
	ROUTE_NOT_FOUND: {
		status: 404,
		message: "Route not found",
		details: "The requested endpoint does not exist or is not implemented.",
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
};
