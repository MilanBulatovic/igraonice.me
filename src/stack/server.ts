import { StackServerApp } from "@stackframe/react";
import { cookies } from "react-router";

export const stackServerApp = new StackServerApp({
  tokenStore: "cookie",
  urls: {
    signIn: "/account/signin",
    signUp: "/account/signup",
    afterSignIn: "/",
    afterSignUp: "/",
  },
  // Credentials will be loaded from environment variables
  projectId: process.env.NEXT_PUBLIC_STACK_PROJECT_ID || process.env.STACK_PROJECT_ID || '',
  publishableClientKey: process.env.NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY || process.env.STACK_PUBLISHABLE_CLIENT_KEY || '',
  secretServerKey: process.env.STACK_SECRET_SERVER_KEY || '',
});

