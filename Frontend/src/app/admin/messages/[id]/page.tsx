"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ConversationThread from "@/components/ConversationThread";

export default function AdminMessageDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();

  useEffect(() => {
    if (localStorage.getItem("role") !== "admin") {
      router.push("/products");
    }
  }, [router]);

  return (
    <div className="p-6 lg:p-8">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex h-[calc(100vh-10rem)] flex-col">
          <ConversationThread
            conversationId={params.id}
            onBack={() => router.push("/admin/messages")}
          />
        </div>
      </div>
    </div>
  );
}