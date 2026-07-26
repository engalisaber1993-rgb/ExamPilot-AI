import { PageHeader } from "@/features/shared";

/** Admin panel entry — scaffold for future user/content management. */
export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl p-8">
      <PageHeader
        title="Admin Panel"
        description="User management, content moderation, and certification configuration will live here."
      />
    </div>
  );
}
