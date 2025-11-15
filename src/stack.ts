import { StackServerApp } from "@stackframe/react";

// Stack Auth server-side app
// Credentials should be in environment variables:
// - NEXT_PUBLIC_STACK_PROJECT_ID or STACK_PROJECT_ID
// - NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY or STACK_PUBLISHABLE_CLIENT_KEY  
// - STACK_SECRET_SERVER_KEY

export const stackServerApp = new StackServerApp({
  tokenStore: "cookie",
  urls: {
    signIn: "/account/signin",
    signUp: "/account/signup",
    afterSignIn: "/",
    afterSignUp: "/",
  },
  projectId: process.env.NEXT_PUBLIC_STACK_PROJECT_ID || process.env.STACK_PROJECT_ID || '',
  publishableClientKey: process.env.NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY || process.env.STACK_PUBLISHABLE_CLIENT_KEY || '',
  secretServerKey: process.env.STACK_SECRET_SERVER_KEY || '',
});

