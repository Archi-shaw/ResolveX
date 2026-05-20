// // // import { Bell, Command, Filter, Search, SlidersHorizontal, UserPlus, Users } from "lucide-react";

// // // const members = [
// // //   { name: "Jordan Davis", email: "jordan@acmecorp.com", role: "ADMIN", initials: "JD", active: "Active since Oct 2023" },
// // //   { name: "Marcus Chen", email: "m.chen@acmecorp.com", role: "MANAGER", img: "/avatar-1.jpg", active: "Active since Dec 2023" },
// // //   { name: "Sarah Lopez", email: "s.lopez@acmecorp.com", role: "AGENT", initials: "SL", inactive: true, active: "Inactive — Away" },
// // //   { name: "Alex Kim", email: "a.kim@acmecorp.com", role: "MEMBER", img: "/avatar-2.jpg", active: "Active since Feb 2024" },
// // // ];

// // // export default function UserDirectoryPage() {
// // //   return (
// // //     <main className="min-h-screen bg-[#07070a] text-white p-6">
// // //       <div className="mx-auto max-w-7xl">

// // //         <section className=" flex items-start justify-between">
// // //           <div>
// // //             <h1 className="text-4xl font-bold tracking-tight">User Directory</h1>
// // //             <p className="mt-2 text-sm text-white/60">
// // //               Manage organization members, assign access levels, and monitor account activity.
// // //             </p>
// // //           </div>
// // //         </section>

// // //         <section className="mt-7 grid grid-cols-4 gap-6">
// // //           {[
// // //             ["TOTAL USERS", "1,284", "+12% ↗"],
// // //             ["ACTIVE NOW", "412", "●●●"],
// // //             ["PENDING INVITES", "24", "✉"],
// // //             ["AVG. SESSION", "42m", "⏱"],
// // //           ].map(([label, value, note]) => (
// // //             <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] p-6 shadow-xl">
// // //               <p className="text-xs font-bold text-white/45">{label}</p>
// // //               <div className="mt-2 flex items-end justify-between">
// // //                 <h2 className="text-4xl font-bold">{value}</h2>
// // //                 <span className="text-xs font-bold text-yellow-400">{note}</span>
// // //               </div>
// // //             </div>
// // //           ))}
// // //         </section>

// // //         <section className="mt-8 flex items-center justify-between">
// // //           <div className="flex gap-6 text-sm">
// // //             <button className="border-b-2 border-violet-400 pb-2 text-white">All Members</button>
// // //             <button className="pb-2 text-white/50">Pending</button>
// // //             <button className="pb-2 text-white/50">Deactivated</button>
// // //           </div>

// // //           <div className="flex gap-3">
// // //             <button className="flex items-center gap-2 rounded-md border border-white/10 px-4 py-2 text-sm">
// // //               <Filter size={14} /> Filter
// // //             </button>
// // //             <button className="flex items-center gap-2 rounded-md border border-white/10 px-4 py-2 text-sm">
// // //               <SlidersHorizontal size={14} /> Sort
// // //             </button>
// // //           </div>
// // //         </section>

// // //         <section className="mt-6 grid grid-cols-3 gap-7">
// // //           {members.map((m) => (
// // //             <article
// // //               key={m.email}
// // //               className="min-h-[250px] rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.025] p-6"
// // //             >
// // //               <div className="flex justify-between">
// // //                 {m.img ? (
// // //                   <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-400 to-slate-900" />
// // //                 ) : (
// // //                   <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-700/60 font-bold">
// // //                     {m.initials}
// // //                   </div>
// // //                 )}

// // //                 <span className="h-fit rounded-full bg-violet-500/40 px-3 py-1 text-[10px] font-bold text-violet-100">
// // //                   {m.role}
// // //                 </span>
// // //               </div>

// // //               <h3 className="mt-8 font-bold">{m.name}</h3>
// // //               <p className="mt-1 text-xs text-white/50">{m.email}</p>

// // //               <p className="mt-4 line-clamp-2 text-xs leading-5 text-white/45">
// // //                 {m.role === "ADMIN"
// // //                   ? "Enterprise strategy and platform operations lead. Overseeing full..."
// // //                   : m.role === "MANAGER"
// // //                   ? "Technical team lead focused on scalability and backend performance..."
// // //                   : m.role === "AGENT"
// // //                   ? "Senior support specialist managing high-priority enterprise tickets and..."
// // //                   : "Marketing analyst utilizing platform data to optimize campaign outreach..."}
// // //               </p>

// // //               <p className="mt-7 text-xs text-white/50">
// // //                 <span className={m.inactive ? "text-white/30" : "text-yellow-400"}>●</span> {m.active}
// // //               </p>

// // //               <div className="mt-5 grid grid-cols-2 gap-3">
// // //                 <button className="rounded-md border border-white/10 bg-white/[0.06] py-2 text-xs font-semibold">
// // //                   <Users className="mr-2 inline h-3 w-3" />
// // //                   Role
// // //                 </button>
// // //                 <button className="rounded-md border border-violet-400/30 py-2 text-xs font-semibold text-violet-200">
// // //                   View Profile
// // //                 </button>
// // //               </div>
// // //             </article>
// // //           ))}
// // //         </section>

// // //         <footer className="mt-16 flex items-center justify-between text-xs text-white/50">
// // //           <p>Showing 1 to 4 of 1,284 members</p>

// // //           <div className="flex items-center gap-4">
// // //             <span>‹</span>
// // //             <button className="rounded bg-violet-300 px-3 py-2 text-black">1</button>
// // //             <span>2</span>
// // //             <span>3</span>
// // //             <span>...</span>
// // //             <span>128</span>
// // //             <span>›</span>
// // //           </div>
// // //         </footer>
// // //       </div>
// // //     </main>
// // //   );
// // // }


// // import { Bell, Command, Filter, Search, SlidersHorizontal, UserPlus, Users } from "lucide-react";

// // const members = [
// //   { name: "Jordan Davis", email: "jordan@acmecorp.com", role: "ADMIN", initials: "JD", active: "Active since Oct 2023" },
// //   { name: "Marcus Chen", email: "m.chen@acmecorp.com", role: "MANAGER", img: "/avatar-1.jpg", active: "Active since Dec 2023" },
// //   { name: "Sarah Lopez", email: "s.lopez@acmecorp.com", role: "AGENT", initials: "SL", inactive: true, active: "Inactive — Away" },
// //   { name: "Alex Kim", email: "a.kim@acmecorp.com", role: "MEMBER", img: "/avatar-2.jpg", active: "Active since Feb 2024" },
// // ];

// // export default function UserDirectoryPage() {
// //   return (
// //     <main className="min-h-screen bg-[#07070a] text-white p-6">
// //       <div className="mx-auto max-w-7xl">

// //         <section className=" flex items-start justify-between">
// //           <div>
// //             <h1 className="text-4xl font-bold tracking-tight">User Directory</h1>
// //             <p className="mt-2 text-sm text-white/60">
// //               Manage organization members, assign access levels, and monitor account activity.
// //             </p>
// //           </div>
// //         </section>

// //         <section className="mt-7 grid grid-cols-4 gap-6">
// //           {[
// //             ["TOTAL USERS", "1,284", "+12% ↗"],
// //             ["ACTIVE NOW", "412", "●●●"],
// //             ["PENDING INVITES", "24", "✉"],
// //             ["AVG. SESSION", "42m", "⏱"],
// //           ].map(([label, value, note]) => (
// //             <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] p-6 shadow-xl">
// //               <p className="text-xs font-bold text-white/45">{label}</p>
// //               <div className="mt-2 flex items-end justify-between">
// //                 <h2 className="text-4xl font-bold">{value}</h2>
// //                 <span className="text-xs font-bold text-yellow-400">{note}</span>
// //               </div>
// //             </div>
// //           ))}
// //         </section>

// //         <section className="mt-8 flex items-center justify-between">
// //           <div className="flex gap-6 text-sm">
// //             <button className="border-b-2 border-violet-400 pb-2 text-white">All Members</button>
// //             <button className="pb-2 text-white/50">Pending</button>
// //             <button className="pb-2 text-white/50">Deactivated</button>
// //           </div>

// //           <div className="flex gap-3">
// //             <button className="flex items-center gap-2 rounded-md border border-white/10 px-4 py-2 text-sm">
// //               <Filter size={14} /> Filter
// //             </button>
// //             <button className="flex items-center gap-2 rounded-md border border-white/10 px-4 py-2 text-sm">
// //               <SlidersHorizontal size={14} /> Sort
// //             </button>
// //           </div>
// //         </section>

// //         <section className="mt-6 grid grid-cols-3 gap-7">
// //           {members.map((m) => (
// //             <article
// //               key={m.email}
// //               className="min-h-[250px] rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.025] p-6"
// //             >
// //               <div className="flex justify-between">
// //                 {m.img ? (
// //                   <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-400 to-slate-900" />
// //                 ) : (
// //                   <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-700/60 font-bold">
// //                     {m.initials}
// //                   </div>
// //                 )}

// //                 <span className="h-fit rounded-full bg-violet-500/40 px-3 py-1 text-[10px] font-bold text-violet-100">
// //                   {m.role}
// //                 </span>
// //               </div>

// //               <h3 className="mt-8 font-bold">{m.name}</h3>
// //               <p className="mt-1 text-xs text-white/50">{m.email}</p>

// //               <p className="mt-4 line-clamp-2 text-xs leading-5 text-white/45">
// //                 {m.role === "ADMIN"
// //                   ? "Enterprise strategy and platform operations lead. Overseeing full..."
// //                   : m.role === "MANAGER"
// //                   ? "Technical team lead focused on scalability and backend performance..."
// //                   : m.role === "AGENT"
// //                   ? "Senior support specialist managing high-priority enterprise tickets and..."
// //                   : "Marketing analyst utilizing platform data to optimize campaign outreach..."}
// //               </p>

// //               <p className="mt-7 text-xs text-white/50">
// //                 <span className={m.inactive ? "text-white/30" : "text-yellow-400"}>●</span> {m.active}
// //               </p>

// //               <div className="mt-5 grid grid-cols-2 gap-3">
// //                 <button className="rounded-md border border-white/10 bg-white/[0.06] py-2 text-xs font-semibold">
// //                   <Users className="mr-2 inline h-3 w-3" />
// //                   Role
// //                 </button>
// //                 <button className="rounded-md border border-violet-400/30 py-2 text-xs font-semibold text-violet-200">
// //                   View Profile
// //                 </button>
// //               </div>
// //             </article>
// //           ))}
// //         </section>

// //         <footer className="mt-16 flex items-center justify-between text-xs text-white/50">
// //           <p>Showing 1 to 4 of 1,284 members</p>

// //           <div className="flex items-center gap-4">
// //             <span>‹</span>
// //             <button className="rounded bg-violet-300 px-3 py-2 text-black">1</button>
// //             <span>2</span>
// //             <span>3</span>
// //             <span>...</span>
// //             <span>128</span>
// //             <span>›</span>
// //           </div>
// //         </footer>
// //       </div>
// //     </main>
// //   );
// // }


// "use client";

// import Link from "next/link";
// import { useMemo, useState } from "react";
// import { Filter, Users, X } from "lucide-react";

// type Role = "MEMBER" | "AGENT" | "MANAGER" | "ADMIN";
// type FilterRole = "ALL" | Role;

// const initialMembers = [
//   {
//     id: "1",
//     name: "Jordan Davis",
//     email: "jordan@acmecorp.com",
//     role: "ADMIN" as Role,
//     initials: "JD",
//     active: "Active since Oct 2023",
//   },
//   {
//     id: "2",
//     name: "Marcus Chen",
//     email: "m.chen@acmecorp.com",
//     role: "MANAGER" as Role,
//     img: "/avatar-1.jpg",
//     active: "Active since Dec 2023",
//   },
//   {
//     id: "3",
//     name: "Sarah Lopez",
//     email: "s.lopez@acmecorp.com",
//     role: "AGENT" as Role,
//     initials: "SL",
//     inactive: true,
//     active: "Inactive — Away",
//   },
//   {
//     id: "4",
//     name: "Alex Kim",
//     email: "a.kim@acmecorp.com",
//     role: "MEMBER" as Role,
//     img: "/avatar-2.jpg",
//     active: "Active since Feb 2024",
//   },
// ];

// const roles: Role[] = ["MEMBER", "AGENT", "MANAGER", "ADMIN"];

// export default function UserDirectoryPage() {
//   const [members, setMembers] = useState(initialMembers);
//   const [filterRole, setFilterRole] = useState<FilterRole>("ALL");
//   const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

//   const filteredMembers = useMemo(() => {
//     if (filterRole === "ALL") return members;
//     return members.filter((member) => member.role === filterRole);
//   }, [members, filterRole]);

//   const selectedUser = members.find((member) => member.id === selectedUserId);

//   function changeRole(role: Role) {
//     if (!selectedUserId) return;

//     setMembers((current) =>
//       current.map((member) =>
//         member.id === selectedUserId ? { ...member, role } : member
//       )
//     );

//     setSelectedUserId(null);
//   }

//   return (
//     <main className="min-h-screen bg-[#07070a] p-6 text-white">
//       <div className="mx-auto max-w-7xl">
//         <section className="flex items-start justify-between">
//           <div>
//             <h1 className="text-4xl font-bold tracking-tight">User Directory</h1>
//             <p className="mt-2 text-sm text-white/60">
//               Manage organization members, assign access levels, and monitor account activity.
//             </p>
//           </div>
//         </section>

//         <section className="mt-7 grid grid-cols-4 gap-6">
//           {[
//             ["TOTAL USERS", "1,284", "+12% ↗"],
//             ["ACTIVE NOW", "412", "●●●"],
//             ["PENDING INVITES", "24", "✉"],
//             ["AVG. SESSION", "42m", "⏱"],
//           ].map(([label, value, note]) => (
//             <div
//               key={label}
//               className="rounded-xl border border-white/10 bg-white/[0.04] p-6 shadow-xl"
//             >
//               <p className="text-xs font-bold text-white/45">{label}</p>

//               <div className="mt-2 flex items-end justify-between">
//                 <h2 className="text-4xl font-bold">{value}</h2>
//                 <span className="text-xs font-bold text-yellow-400">{note}</span>
//               </div>
//             </div>
//           ))}
//         </section>

//         <section className="mt-8 flex items-center justify-between">
//           <div className="flex flex-wrap gap-3 text-sm">
//             {(["ALL", "MEMBER", "AGENT", "MANAGER", "ADMIN"] as FilterRole[]).map(
//               (role) => (
//                 <button
//                   key={role}
//                   onClick={() => setFilterRole(role)}
//                   className={`rounded-md px-4 py-2 transition ${
//                     filterRole === role
//                       ? "bg-violet-500 text-white"
//                       : "border border-white/10 text-white/50 hover:text-white"
//                   }`}
//                 >
//                   {role === "ALL" ? "All Members" : role}
//                 </button>
//               )
//             )}
//           </div>
//         </section>

//         <section className="mt-6 grid grid-cols-3 gap-7">
//           {filteredMembers.map((member) => (
//             <article
//               key={member.id}
//               className="min-h-[250px] rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.025] p-6"
//             >
//               <div className="flex justify-between">
//                 {member.img ? (
//                   <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-400 to-slate-900" />
//                 ) : (
//                   <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-700/60 font-bold">
//                     {member.initials}
//                   </div>
//                 )}

//                 <span className="h-fit rounded-full bg-violet-500/40 px-3 py-1 text-[10px] font-bold text-violet-100">
//                   {member.role}
//                 </span>
//               </div>

//               <h3 className="mt-8 font-bold">{member.name}</h3>
//               <p className="mt-1 text-xs text-white/50">{member.email}</p>

//               <p className="mt-4 line-clamp-2 text-xs leading-5 text-white/45">
//                 {member.role === "ADMIN"
//                   ? "Enterprise strategy and platform operations lead. Overseeing full access controls..."
//                   : member.role === "MANAGER"
//                   ? "Technical team lead focused on scalability and backend performance..."
//                   : member.role === "AGENT"
//                   ? "Senior support specialist managing high-priority enterprise tickets..."
//                   : "Marketing analyst utilizing platform data to optimize campaign outreach..."}
//               </p>

//               <p className="mt-7 text-xs text-white/50">
//                 <span
//                   className={member.inactive ? "text-white/30" : "text-yellow-400"}
//                 >
//                   ●
//                 </span>{" "}
//                 {member.active}
//               </p>

//               <div className="mt-5 grid grid-cols-2 gap-3">
//                 <button
//                   onClick={() => setSelectedUserId(member.id)}
//                   className="rounded-md border border-white/10 bg-white/[0.06] py-2 text-xs font-semibold"
//                 >
//                   <Users className="mr-2 inline h-3 w-3" />
//                   Role
//                 </button>

//                 <Link
//                   href={`/profile/${member.id}`}
//                   className="rounded-md border border-violet-400/30 py-2 text-center text-xs font-semibold text-violet-200"
//                 >
//                   View Profile
//                 </Link>
//               </div>
//             </article>
//           ))}
//         </section>

//         <footer className="mt-16 flex items-center justify-between text-xs text-white/50">
//           <p>
//             Showing {filteredMembers.length} of {members.length} members
//           </p>
//         </footer>
//       </div>

//       {selectedUser && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
//           <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#111116] p-6 shadow-2xl">
//             <div className="flex items-center justify-between">
//               <h2 className="text-xl font-bold">Change Role</h2>

//               <button
//                 onClick={() => setSelectedUserId(null)}
//                 className="rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             <p className="mt-2 text-sm text-white/50">
//               Change role for {selectedUser.name}
//             </p>

//             <div className="mt-6 grid gap-3">
//               {roles.map((role) => (
//                 <button
//                   key={role}
//                   onClick={() => changeRole(role)}
//                   className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition ${
//                     selectedUser.role === role
//                       ? "border-violet-400 bg-violet-500/20 text-violet-200"
//                       : "border-white/10 bg-white/[0.04] text-white/70 hover:text-white"
//                   }`}
//                 >
//                   {role}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>
//       )}
//     </main>
//   );
// }


"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Filter, Loader2, Users, X } from "lucide-react";

type Role = "MEMBER" | "AGENT" | "MANAGER" | "ADMIN";
type FilterRole = "ALL" | Role;

type Member = {
  id: string;
  name: string;
  email: string;
  role: Role;
  initials?: string;
  img?: string;
  inactive?: boolean;
  active: string;
};

const initialMembers: Member[] = [
  {
    id: "1",
    name: "Jordan Davis",
    email: "jordan@acmecorp.com",
    role: "ADMIN",
    initials: "JD",
    active: "Active since Oct 2023",
  },
  {
    id: "2",
    name: "Marcus Chen",
    email: "m.chen@acmecorp.com",
    role: "MANAGER",
    img: "/avatar-1.jpg",
    active: "Active since Dec 2023",
  },
  {
    id: "3",
    name: "Sarah Lopez",
    email: "s.lopez@acmecorp.com",
    role: "AGENT",
    initials: "SL",
    inactive: true,
    active: "Inactive — Away",
  },
  {
    id: "4",
    name: "Alex Kim",
    email: "a.kim@acmecorp.com",
    role: "MEMBER",
    img: "/avatar-2.jpg",
    active: "Active since Feb 2024",
  },
];

const roles: Role[] = ["MEMBER", "AGENT", "MANAGER", "ADMIN"];

export default function UserDirectoryPage() {
  const [members, setMembers] = useState<Member[]>(initialMembers);

  const [filterRole, setFilterRole] =
    useState<FilterRole>("ALL");

  const [selectedUserId, setSelectedUserId] =
    useState<string | null>(null);

  const [selectedRole, setSelectedRole] =
    useState<Role | null>(null);

  const [loading, setLoading] = useState(false);

  const filteredMembers = useMemo(() => {
    if (filterRole === "ALL") return members;

    return members.filter(
      (member) => member.role === filterRole
    );
  }, [members, filterRole]);

  const selectedUser = members.find(
    (member) => member.id === selectedUserId
  );

  async function updateRoleInDatabase() {
    if (!selectedUserId || !selectedRole) return;

    try {
      setLoading(true);
      const response = await fetch(
        `/api/users/${selectedUserId}/role`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: selectedRole,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update role");
      }

      setMembers((current) =>
        current.map((member) =>
          member.id === selectedUserId
            ? {
                ...member,
                role: selectedRole,
              }
            : member
        )
      );

      setSelectedUserId(null);
      setSelectedRole(null);
    } catch (error) {
      console.error(error);
      alert("Failed to update role");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07070a] p-6 text-white">
      <div className="mx-auto max-w-7xl">
        <section className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              User Directory
            </h1>

            <p className="mt-2 text-sm text-white/60">
              Manage organization members, assign access
              levels, and monitor account activity.
            </p>
          </div>
        </section>

        {/* STATS */}
        <section className="mt-7 grid grid-cols-4 gap-6">
          {[
            ["TOTAL USERS", "1,284", "+12% ↗"],
            ["ACTIVE NOW", "412", "●●●"],
            ["PENDING INVITES", "24", "✉"],
            ["AVG. SESSION", "42m", "⏱"],
          ].map(([label, value, note]) => (
            <div
              key={label}
              className="rounded-xl border border-white/10 bg-white/[0.04] p-6"
            >
              <p className="text-xs font-bold text-white/45">
                {label}
              </p>

              <div className="mt-2 flex items-end justify-between">
                <h2 className="text-4xl font-bold">
                  {value}
                </h2>

                <span className="text-xs font-bold text-yellow-400">
                  {note}
                </span>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-8 flex items-center justify-between">
          <div className="flex flex-wrap gap-3 text-sm">
            {(
              [
                "ALL",
                "MEMBER",
                "AGENT",
                "MANAGER",
                "ADMIN",
              ] as FilterRole[]
            ).map((role) => (
              <button
                key={role}
                onClick={() => setFilterRole(role)}
                className={`rounded-md px-4 py-2 transition ${
                  filterRole === role
                    ? "bg-violet-500 text-white"
                    : "border border-white/10 text-white/50"
                }`}
              >
                {role === "ALL"
                  ? "All Members"
                  : role}
              </button>
            ))}
          </div>
        </section>

        {/* USERS */}
        <section className="mt-6 grid grid-cols-3 gap-7">
          {filteredMembers.map((member) => (
            <article
              key={member.id}
              className="rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.025] p-6"
            >
              <div className="flex justify-between">
                {member.img ? (
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-400 to-slate-900" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-700/60 font-bold">
                    {member.initials}
                  </div>
                )}

                <span className="rounded-full bg-violet-500/40 px-3 py-1 text-[10px] font-bold text-violet-100">
                  {member.role}
                </span>
              </div>

              <h3 className="mt-8 font-bold">
                {member.name}
              </h3>

              <p className="mt-1 text-xs text-white/50">
                {member.email}
              </p>

              <p className="mt-4 text-xs leading-5 text-white/45">
                {member.role === "ADMIN"
                  ? "Enterprise strategy and platform operations lead."
                  : member.role === "MANAGER"
                  ? "Technical team lead focused on scalability."
                  : member.role === "AGENT"
                  ? "Senior support specialist handling tickets."
                  : "Marketing analyst optimizing campaign outreach."}
              </p>

              <p className="mt-7 text-xs text-white/50">
                <span
                  className={
                    member.inactive
                      ? "text-white/30"
                      : "text-yellow-400"
                  }
                >
                  ●
                </span>{" "}
                {member.active}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setSelectedUserId(member.id);
                    setSelectedRole(member.role);
                  }}
                  className="rounded-md border border-white/10 bg-white/[0.06] py-2 text-xs font-semibold"
                >
                  <Users className="mr-2 inline h-3 w-3" />
                  Role
                </button>

                <Link
                  href={`/profile/${member.id}`}
                  className="rounded-md border border-violet-400/30 py-2 text-center text-xs font-semibold text-violet-200"
                >
                  View Profile
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#111116] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                Change Role
              </h2>

              <button
                onClick={() => {
                  setSelectedUserId(null);
                  setSelectedRole(null);
                }}
                className="rounded-md p-1 hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-2 text-sm text-white/50">
              Change role for {selectedUser.name}
            </p>

            <div className="mt-6 grid gap-3">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`rounded-lg border px-4 py-3 text-left text-sm font-semibold transition ${
                    selectedRole === role
                      ? "border-violet-400 bg-violet-500/20 text-violet-200"
                      : "border-white/10 bg-white/[0.04] text-white/70"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <button
              onClick={updateRoleInDatabase}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center rounded-lg bg-violet-600 py-3 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Role"
              )}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}