import sql from "../../utils/sql.js";
import { Pool } from '@neondatabase/serverless';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function POST(request) {
  try {
    // Only allow in development
    if (process.env.NODE_ENV === 'production') {
      return Response.json(
        { error: "This endpoint is disabled in production" },
        { status: 403 }
      );
    }

    console.log('[Migrate] Starting database migration...');

    const pool = new Pool({ connectionString: process.env.DATABASE_URL });

    // Read migration SQL file
    // Use process.cwd() to get the project root
    const migrationPath = join(process.cwd(), 'database', 'migrate_to_auth_users.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');

    // Execute migration steps directly
    const results = [];

    // Step 1: Drop foreign key constraints from playrooms
    try {
      await pool.query('ALTER TABLE playrooms DROP CONSTRAINT IF EXISTS playrooms_user_id_fkey');
      results.push({ step: 'Drop playrooms constraint', success: true });
    } catch (error) {
      results.push({ step: 'Drop playrooms constraint', success: false, error: error.message });
    }

    // Step 2: Drop foreign key constraints from reviews
    try {
      await pool.query('ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_user_id_fkey');
      results.push({ step: 'Drop reviews constraint', success: true });
    } catch (error) {
      results.push({ step: 'Drop reviews constraint', success: false, error: error.message });
    }

    // Step 3: Add foreign key constraints to auth_users
    try {
      await pool.query(`
        ALTER TABLE playrooms 
        ADD CONSTRAINT playrooms_user_id_fkey 
        FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
      `);
      results.push({ step: 'Add playrooms constraint to auth_users', success: true });
    } catch (error) {
      if (error.message.includes('already exists')) {
        results.push({ step: 'Add playrooms constraint to auth_users', success: true, skipped: true });
      } else {
        results.push({ step: 'Add playrooms constraint to auth_users', success: false, error: error.message });
      }
    }

    try {
      await pool.query(`
        ALTER TABLE reviews 
        ADD CONSTRAINT reviews_user_id_fkey 
        FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
      `);
      results.push({ step: 'Add reviews constraint to auth_users', success: true });
    } catch (error) {
      if (error.message.includes('already exists')) {
        results.push({ step: 'Add reviews constraint to auth_users', success: true, skipped: true });
      } else {
        results.push({ step: 'Add reviews constraint to auth_users', success: false, error: error.message });
      }
    }

    // Step 4: Drop the unused 'users' table
    try {
      const dropResult = await pool.query('DROP TABLE IF EXISTS users CASCADE');
      results.push({ step: 'Drop users table', success: true, message: 'Users table dropped successfully' });
    } catch (error) {
      results.push({ step: 'Drop users table', success: false, error: error.message });
    }

    console.log('[Migrate] Migration completed successfully');

    return Response.json({
      success: true,
      message: 'Database migration completed successfully',
      results
    });

  } catch (error) {
    console.error('[Migrate] Error:', error);
    return Response.json(
      { 
        error: "Failed to migrate database", 
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

