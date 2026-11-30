import Navigation from "../components/Navigation";
import MemberAvatar from "../components/MemberAvatar";

const members = ["Muku", "Mishapu", "Isu", "Borapu", "Niloy", "Maiza", "Ammu"];

export default function MembersPage() {
  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <Navigation />

      <div className="mx-auto max-w-6xl p-6">
        <h1 className="text-3xl font-bold">Family Members</h1>
        <p className="mt-3 text-gray-400">Your seven family accounts.</p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member, index) => (
            <div key={member} className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <MemberAvatar name={member} size="lg" />
              <h2 className="mt-4 text-xl font-semibold">{member}</h2>
              <p className="mt-1 text-sm text-gray-400">
                {member === "Niloy" ? "Family Admin" : `Family Member ${index + 1}`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
