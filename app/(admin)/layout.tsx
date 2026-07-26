import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — ExamPilot AI",
  description: "ExamPilot AI administration panel",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {/* Admin shell will replace this placeholder when the panel is built */}
      {children}
    </div>
  );
}
