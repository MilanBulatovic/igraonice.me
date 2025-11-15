// Stack Auth middleware for API routes
import { stackServerApp } from "@/stack";

/**
 * Require authentication - throws 401 if not authenticated
 */
export async function requireAuth(request) {
  const user = await stackServerApp.getUser({ or: "throw" });
  return user;
}

/**
 * Require admin role - throws 403 if not admin
 */
export async function requireAdmin(request) {
  const user = await requireAuth(request);
  
  const role = user.clientReadOnlyMetadata?.role || user.serverReadOnlyMetadata?.role || 'user';
  
  if (role !== 'admin') {
    return Response.json(
      { error: "Forbidden: Admin access required" },
      { status: 403 }
    );
  }
  
  return user;
}

