// Static route registration for production/serverless environments
// This file statically imports and registers all API routes to avoid filesystem scanning

import { Hono } from 'hono';
import type { Handler } from 'hono/types';

const API_BASENAME = '/api';
const api = new Hono();

// Helper function to create a handler for a route method
function createRouteHandler(routeModule: any, method: string): Handler {
  return async (c) => {
    const params = c.req.param();
    
    // Validate ID parameter if present
    if (params.id && (isNaN(Number(params.id)) || params.id.includes('.'))) {
      return c.json({ error: "Invalid ID parameter" }, 400);
    }
    
    // Call the route handler with Web API Request
    const handler = routeModule[method];
    if (!handler) {
      return c.json({ error: `Method ${method} not found` }, 405);
    }
    
    return await handler(c.req.raw, { params });
  };
}

// Statically import and register all API routes
async function registerProductionRoutes() {
  try {
    // Note: /api/auth/login and /api/auth/signup are already registered directly in __create/index.ts
    // so we skip them here to avoid duplication
    
    // Auth routes
    const authToken = await import('../src/app/api/auth/token/route.js');
    if (authToken.GET) api.get('/auth/token', createRouteHandler(authToken, 'GET'));
    
    const authExpoWebSuccess = await import('../src/app/api/auth/expo-web-success/route.js');
    if (authExpoWebSuccess.GET) api.get('/auth/expo-web-success', createRouteHandler(authExpoWebSuccess, 'GET'));
    
    // Playrooms routes
    const playrooms = await import('../src/app/api/playrooms/route.js');
    if (playrooms.GET) api.get('/playrooms', createRouteHandler(playrooms, 'GET'));
    if (playrooms.POST) api.post('/playrooms', createRouteHandler(playrooms, 'POST'));
    
    const playroomsSeed = await import('../src/app/api/playrooms/seed/route.js');
    if (playroomsSeed.POST) api.post('/playrooms/seed', createRouteHandler(playroomsSeed, 'POST'));
    
    const playroomsId = await import('../src/app/api/playrooms/[id]/route.js');
    if (playroomsId.GET) api.get('/playrooms/:id', createRouteHandler(playroomsId, 'GET'));
    if (playroomsId.PUT) api.put('/playrooms/:id', createRouteHandler(playroomsId, 'PUT'));
    if (playroomsId.DELETE) api.delete('/playrooms/:id', createRouteHandler(playroomsId, 'DELETE'));
    
    const playroomsIdStatus = await import('../src/app/api/playrooms/[id]/status/route.js');
    if (playroomsIdStatus.PUT) api.put('/playrooms/:id/status', createRouteHandler(playroomsIdStatus, 'PUT'));
    if (playroomsIdStatus.PATCH) api.patch('/playrooms/:id/status', createRouteHandler(playroomsIdStatus, 'PATCH'));
    
    const playroomsIdLiveCrowd = await import('../src/app/api/playrooms/[id]/live-crowd/route.js');
    if (playroomsIdLiveCrowd.GET) api.get('/playrooms/:id/live-crowd', createRouteHandler(playroomsIdLiveCrowd, 'GET'));
    if (playroomsIdLiveCrowd.PUT) api.put('/playrooms/:id/live-crowd', createRouteHandler(playroomsIdLiveCrowd, 'PUT'));
    
    const playroomsIdGoogleReviews = await import('../src/app/api/playrooms/[id]/google-reviews/route.js');
    if (playroomsIdGoogleReviews.GET) api.get('/playrooms/:id/google-reviews', createRouteHandler(playroomsIdGoogleReviews, 'GET'));
    
    // User routes
    const userProfile = await import('../src/app/api/user/profile/route.js');
    if (userProfile.GET) api.get('/user/profile', createRouteHandler(userProfile, 'GET'));
    if (userProfile.PUT) api.put('/user/profile', createRouteHandler(userProfile, 'PUT'));
    
    // Favorites routes
    const favorites = await import('../src/app/api/favorites/route.js');
    if (favorites.GET) api.get('/favorites', createRouteHandler(favorites, 'GET'));
    if (favorites.POST) api.post('/favorites', createRouteHandler(favorites, 'POST'));
    if (favorites.DELETE) api.delete('/favorites', createRouteHandler(favorites, 'DELETE'));
    
    // Upload routes
    const upload = await import('../src/app/api/upload/route.js');
    if (upload.POST) api.post('/upload', createRouteHandler(upload, 'POST'));
    
    const uploadSignature = await import('../src/app/api/upload/signature/route.js');
    if (uploadSignature.GET) api.get('/upload/signature', createRouteHandler(uploadSignature, 'GET'));
    
    // Contact route
    const contact = await import('../src/app/api/contact/route.js');
    if (contact.POST) api.post('/contact', createRouteHandler(contact, 'POST'));
    
    // Admin routes
    const adminPendingPlayrooms = await import('../src/app/api/admin/pending-playrooms/route.js');
    if (adminPendingPlayrooms.GET) api.get('/admin/pending-playrooms', createRouteHandler(adminPendingPlayrooms, 'GET'));

    const adminListingsVisibility = await import('../src/app/api/admin/listings-visibility/route.js');
    if (adminListingsVisibility.GET) api.get('/admin/listings-visibility', createRouteHandler(adminListingsVisibility, 'GET'));
    if (adminListingsVisibility.PUT) api.put('/admin/listings-visibility', createRouteHandler(adminListingsVisibility, 'PUT'));
    
    const adminUpdateCoordinates = await import('../src/app/api/admin/update-coordinates/route.js');
    if (adminUpdateCoordinates.POST) api.post('/admin/update-coordinates', createRouteHandler(adminUpdateCoordinates, 'POST'));
    
    const adminListUsers = await import('../src/app/api/admin/list-users/route.js');
    if (adminListUsers.GET) api.get('/admin/list-users', createRouteHandler(adminListUsers, 'GET'));
    
    const adminCreateTestUser = await import('../src/app/api/admin/create-test-user/route.js');
    if (adminCreateTestUser.POST) api.post('/admin/create-test-user', createRouteHandler(adminCreateTestUser, 'POST'));
    
    const adminCheckPassword = await import('../src/app/api/admin/check-password/route.js');
    if (adminCheckPassword.POST) api.post('/admin/check-password', createRouteHandler(adminCheckPassword, 'POST'));
    
    const adminAddPassword = await import('../src/app/api/admin/add-password/route.js');
    if (adminAddPassword.POST) api.post('/admin/add-password', createRouteHandler(adminAddPassword, 'POST'));
    
    const adminCleanupBlobUrls = await import('../src/app/api/admin/cleanup-blob-urls/route.js');
    if (adminCleanupBlobUrls.GET) api.get('/admin/cleanup-blob-urls', createRouteHandler(adminCleanupBlobUrls, 'GET'));
    
    const adminMigrateDatabase = await import('../src/app/api/admin/migrate-database/route.js');
    if (adminMigrateDatabase.POST) api.post('/admin/migrate-database', createRouteHandler(adminMigrateDatabase, 'POST'));
    
    const adminTestVerify = await import('../src/app/api/admin/test-verify/route.js');
    if (adminTestVerify.GET) api.get('/admin/test-verify', createRouteHandler(adminTestVerify, 'GET'));
    
    // SSR test route
    const ssrTest = await import('../src/app/api/__create/ssr-test/route.js');
    if (ssrTest.GET) api.get('/__create/ssr-test', createRouteHandler(ssrTest, 'GET'));
    
  } catch (error) {
    console.error('[production-routes] Error registering routes:', error);
    throw error;
  }
}

// Export function to register routes (called from index.ts)
export { api, API_BASENAME, registerProductionRoutes };

