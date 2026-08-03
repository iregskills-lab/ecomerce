"use client";

import { useRouter } from "next/navigation";
import ConversationThread from "@/components/ConversationThread";

export default function CustomerMessageDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-3xl flex-col px-4 py-6 lg:px-8">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex h-full max-h-[calc(100vh-7rem)] flex-col">
          <ConversationThread
            conversationId={params.id}
            onBack={() => router.push("/products/messages")}
          />
        </div>
      </div>
    </div>
  );
}