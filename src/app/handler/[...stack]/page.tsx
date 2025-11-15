// Stack Auth handler route
// This handles all Stack Auth callbacks (signin, signup, callback, etc.)

import { stackHandler } from "@stackframe/react";
import { stackServerApp } from "@/stack";

export async function loader({ request }) {
  return stackHandler({
    request,
    serverApp: stackServerApp,
  });
}

export default function StackHandler() {
  return null;
}

