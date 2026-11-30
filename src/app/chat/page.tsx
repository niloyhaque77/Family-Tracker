
import Navigation from "../components/Navigation";

export default function ChatPage() {
  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <Navigation />

      <div className="mx-auto max-w-6xl p-6">
        <h1 className="text-3xl font-bold">Family Chat</h1>

        <p className="mt-3 text-gray-400">
          Your private family group conversation.
        </p>

        <div className="mt-8 flex min-h-[400px] flex-col rounded-2xl border border-white/10 bg-[#111827]">
          <div className="border-b border-white/10 p-5">
            <h2 className="font-semibold">Family Group</h2>
            <p className="mt-1 text-sm text-gray-400">
              5 family members
            </p>
          </div>

          <div className="flex flex-1 items-center justify-center p-6">
            <p className="text-center text-gray-500">
              No messages yet. Your family conversation will appear here
              after we connect the database.
            </p>
          </div>

          <div className="border-t border-white/10 p-4">
            <input
              type="text"
              placeholder="Messaging will be enabled soon..."
              disabled
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-gray-400 outline-none"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
