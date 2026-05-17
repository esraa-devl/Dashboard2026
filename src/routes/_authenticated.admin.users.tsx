import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: () => (
    <div className="border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
      User management is not exposed by the current backend.
    </div>
  ),
});
