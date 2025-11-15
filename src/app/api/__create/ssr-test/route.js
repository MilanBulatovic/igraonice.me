// SSR Test endpoint - only available in development
// This endpoint is disabled in production to avoid build errors
export async function GET(request) {
	// Only allow in development
	if (process.env.NODE_ENV === 'production') {
		return Response.json(
			{ error: "This endpoint is disabled in production" },
			{ status: 403 }
		);
	}

	// In development, return a simple response to avoid import errors
	return Response.json({
		message: "SSR test endpoint is available in development mode",
		note: "Full SSR testing is disabled to prevent build errors"
	});
}
