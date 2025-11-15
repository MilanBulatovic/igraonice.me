"use client";

import { StackClientApp } from "@stackframe/react";
import { useNavigate } from "react-router-dom";

// Stack Auth client-side app
// Credentials should be in environment variables:
// - NEXT_PUBLIC_STACK_PROJECT_ID
// - NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY

export const stackClientApp = new StackClientApp({ 
  tokenStore: "cookie", 
  projectId: process.env.NEXT_PUBLIC_STACK_PROJECT_ID || '', 
  publishableClientKey: process.env.NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY || '',
  redirectMethod: {
    useNavigate,
  }, 
}); 
