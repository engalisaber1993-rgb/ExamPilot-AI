import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

/** Global 404 page for unknown routes. */
export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
        <FileQuestion className="h-7 w-7 text-primary" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Button className="mt-6" asChild>
        <Link href={ROUTES.home}>Back to dashboard</Link>
      </Button>
    </div>
  );
}
