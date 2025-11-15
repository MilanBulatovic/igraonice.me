import type { Plugin } from 'vite';
import path from 'node:path';
import fs from 'node:fs';

/**
 * Vite plugin to fix Stack Auth module resolution issues
 * Resolves @stackframe/stack-ui imports to correct file paths
 */
export function stackAuthResolve(): Plugin {
  return {
    name: 'stack-auth-resolve',
    enforce: 'pre',
    resolveId(id, importer) {
      // Fix for action-dialog and other component imports from @stackframe/stack-ui
      if (importer?.includes('@stackframe/stack-ui/dist/index.js') && id.startsWith('./components/')) {
        const stackUiPath = path.resolve(process.cwd(), 'node_modules/@stackframe/stack-ui');
        const componentPath = path.resolve(stackUiPath, 'dist', id);
        
        // Try with .js extension
        const jsPath = componentPath + '.js';
        if (fs.existsSync(jsPath)) {
          return jsPath;
        }
        
        // Try without extension (directory)
        if (fs.existsSync(componentPath)) {
          const indexPath = path.join(componentPath, 'index.js');
          if (fs.existsSync(indexPath)) {
            return indexPath;
          }
        }
      }
      
      // Fix for direct action-dialog imports
      if (id.includes('@stackframe/stack-ui/dist/components/action-dialog')) {
        const resolvedPath = path.resolve(
          process.cwd(),
          'node_modules/@stackframe/stack-ui/dist/components/action-dialog.js'
        );
        if (fs.existsSync(resolvedPath)) {
          return resolvedPath;
        }
      }
      
      // Fix for other relative imports from @stackframe/stack-ui
      if (importer?.includes('@stackframe/stack-ui') && id.startsWith('./')) {
        const importerDir = path.dirname(importer);
        const resolvedPath = path.resolve(importerDir, id);
        
        // Try with .js extension first
        const jsPath = resolvedPath + '.js';
        if (fs.existsSync(jsPath)) {
          return jsPath;
        }
        
        // Try without extension
        if (fs.existsSync(resolvedPath)) {
          return resolvedPath;
        }
      }
      
      return null;
    },
  };
}

