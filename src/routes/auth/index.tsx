import { createFileRoute, Navigate } from "@tanstack/react-router";

/** Auth landing removed — send users straight to login. */
export const Route = createFileRoute("/auth/")({
  component: () => <Navigate to="/auth/login" replace />,
});
