import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/reviews")({
  component: () => (
    <div className="border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
      Reviews are not enabled in the current backend.
    </div>
  ),
});
