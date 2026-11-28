"use client";

const steps = [
  ["Create your organisation", "Get an isolated workspace with you as its admin."],
  ["Invite your team", "Send single-use, 7-day invitation links with a role attached."],
  ["Triage & assign", "Managers route incoming tickets to the right agent."],
  ["Resolve & measure", "Agents work tickets to resolution; analytics shows how the team is doing."],
];

export default function LaunchSteps() {
  return (
    <section id="docs" className="bg-[#0B090F] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-semibold">How it works</h2>
        </div>

        <div className="grid gap-8 md:grid-cols-4">
          {steps.map(([title, desc], index) => (
            <div key={title} className="text-center">
              <div className="mx-auto mb-6 flex h-11 w-11 items-center justify-center rounded-full border border-violet-300 text-violet-200">
                {index + 1}
              </div>

              <h3 className="mb-2 text-sm font-semibold">{title}</h3>
              <p className="text-xs leading-5 text-zinc-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}