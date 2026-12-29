import { createFileRoute, redirect } from "@tanstack/react-router";

// Old address of the private Base gas page; kept so saved links still open.
export const Route = createFileRoute("/base-gas-k7q2x")({
  beforeLoad: () => {
    throw redirect({ to: "/secret", search: { view: 'gas' }, statusCode: 301 });
  },
});
