
import Navigation from "../components/Navigation";

export default function HistoryPage() {
  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <Navigation />

      <div className="mx-auto max-w-6xl p-6">
        <h1 className="text-3xl font-bold">Family History</h1>
        <p className="mt-3 text-gray-400">
          View your family's financial transactions and activities.
        </p>

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#111827] p-6">
          <h2 className="text-xl font-semibold">Recent Activities</h2>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="font-medium">Family Portal Created</p>
              <p className="mt-1 text-sm text-gray-400">
                The family management system was started.
              </p>
            </div>

            <div className="rounded-xl bg-white/5 p-4">
              <p className="font-medium">Monthly Rent</p>
              <p className="mt-1 text-sm text-gray-400">
                Monthly rent amount: ৳44,000
              </p>
            </div>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Real transaction history will appear here after database setup.
          </p>
        </div>
      </div>
    </main>
  );
}
