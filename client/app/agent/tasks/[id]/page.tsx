// app/page.tsx
import {
  ArrowLeft,
  Share2,
  User,
  Paperclip,
  Download,
  Send,
  Archive,
  Building2,
  Link,
  Bold,
  Italic,
  List,
  Settings,
} from "lucide-react";

export default function TicketPage() {
  return (
    <main className="min-h-screen bg-[#050506] text-[#f3f0ff] grid place-items-center p-5">
      <section className="h-[860px] w-full max-w-[1180px] overflow-hidden rounded-2xl border border-[#28242e] bg-[#09090b] shadow-2xl">
        <header className="flex h-[72px] items-center justify-between border-b border-[#242029] px-6">
          <div className="flex items-center gap-3">
            <ArrowLeft size={18} />
            <span className="text-xs text-[#85808e]">#RX-8291</span>
            <span className="h-5 w-px bg-[#2c2832]" />
            <strong>Database connection latency spikes</strong>
            <span className="rounded border border-[#5f3a91] bg-[#2a1947] px-2.5 py-1 text-[11px] text-[#b89cff]">
              IN PROGRESS
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button className="flex h-9 items-center gap-2 rounded-md border border-[#2d2835] bg-[#121116] px-3.5 text-sm">
              <Share2 size={15} /> Share
            </button>
            <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#8c68ff] to-[#1c9bb2] text-[11px]">
              AC
            </div>
          </div>
        </header>

        <div className="grid h-[calc(100%-72px)] grid-cols-[1fr_330px]">
          <section className="relative border-r border-[#242029] px-8 pt-7 pb-60">
            <Message
              name="Sarah Mitchell"
              time="10:24 AM"
              text="We’ve noticed intermittent connection timeouts in our US-East-1 cluster starting around 09:00 UTC today. It’s causing about a 5% error rate on our production API."
            />

            <div className="ml-auto mb-7 max-w-[680px]">
              <div className="mb-2 flex items-center justify-end gap-3 text-[13px] text-[#9b7cff]">
                <span className="text-[#85808e]">10:45 AM</span>
                <strong>Alex Chen (Agent)</strong>
                <div className="grid h-8 w-8 place-items-center rounded-md border border-[#5a3b8a] bg-[#24143d]">
                  ↩
                </div>
              </div>

              <div className="rounded-md border border-[#4f3478] bg-[#14101b] p-4 leading-relaxed">
                Hi Sarah, I’m looking into this now. I’ve initiated a trace on the US-East-1
                instances. Could you provide the requestId for one of the failed transactions?
              </div>
            </div>

            <div className="mx-auto mb-8 w-fit rounded bg-[#1e1d22] px-3.5 py-2 text-[11px] text-[#aaa4b4]">
              STATUS UPDATED TO “IN PROGRESS” • 11:02 AM
            </div>

            <Message
              name="Sarah Mitchell"
              time="11:15 AM"
              text="Attached is the log export from the affected timeframe. The trace ID is included in the header."
              attachment
            />

            <ReplyBox />
          </section>

          <aside className="relative p-6">
            <div className="mb-6 flex items-center justify-between text-xs tracking-[0.12em] text-[#85808e]">
              <span>PROPERTIES</span>
              <Settings size={15} />
            </div>

            <Property label="PRIORITY" value="Critical" danger />
            <Property label="ASSIGNED AGENT" value="Alex Chen" icon={<User size={14} />} />
            <Property label="DEPARTMENT" value="Cloud Operations" icon={<Building2 size={14} />} />

            <div className="mt-2 border-t border-[#292530] pt-5">
              <span className="text-xs text-[#85808e]">CUSTOMER</span>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-12 w-12 rounded bg-gradient-to-br from-[#331326] via-[#5b1748] to-[#1b0f1e]" />
                <div>
                  <strong className="text-sm">Sarah Mitchell</strong>
                  <p className="mt-1 text-xs text-[#85808e]">CTO, Vertex Analytics</p>
                </div>
              </div>
            </div>

            <div className="my-6 flex justify-between">
              <div className="grid gap-2">
                <span className="text-xs text-[#85808e]">PLAN</span>
                <b className="w-fit rounded border border-[#6c5522] px-1.5 py-0.5 text-[11px] text-[#ffd35a]">
                  ENTERPRISE
                </b>
              </div>
              <div className="grid gap-2">
                <span className="text-xs text-[#85808e]">REGION</span>
                <b className="text-sm">US-East-1</b>
              </div>
            </div>

            <div className="mb-5">
              <div className="flex justify-between">
                <span className="text-xs text-[#85808e]">ACCOUNT HEALTH</span>
                <b className="text-xs">92%</b>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-[#292532]">
                <div className="h-full w-[92%] rounded-full bg-[#9b7cff]" />
              </div>
            </div>

            <button className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#2d2835] bg-[#121116] text-sm">
              <Link size={14} /> View Customer CRM
            </button>

            <div className="absolute bottom-5 left-6 right-6">
              <button className="mb-3 h-11 w-full rounded-md bg-[#9b7cff] text-sm font-medium text-white">
                Resolve Ticket
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button className="h-9 rounded-md border border-[#2d2835] bg-[#121116] text-sm">
                  Transfer
                </button>
                <button className="flex h-9 items-center justify-center gap-2 rounded-md border border-[#2d2835] bg-[#121116] text-sm">
                  <Archive size={13} /> Archive
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function Message({
  name,
  time,
  text,
  attachment,
}: {
  name: string;
  time: string;
  text: string;
  attachment?: boolean;
}) {
  return (
    <div className="mb-6 grid grid-cols-[40px_1fr] gap-3.5">
      <div className="grid h-8 w-8 place-items-center rounded bg-[#222127] text-[#bbb4c8]">
        <User size={15} />
      </div>

      <div>
        <div className="mb-2 flex gap-3 text-[13px]">
          <strong>{name}</strong>
          <span className="text-[#85808e]">{time}</span>
        </div>

        <div className="max-w-[680px] rounded-md bg-[#232128] p-4 leading-relaxed">
          <p>{text}</p>

          {attachment && (
            <div className="mt-3 grid grid-cols-[24px_1fr_24px] items-center gap-2.5 border border-[#2d2933] bg-[#08080a] p-3.5">
              <Paperclip size={15} />
              <div>
                <strong className="block text-[13px]">error_logs_us_east_1.csv</strong>
                <span className="text-[11px] text-[#77717f]">1.2 MB • CSV</span>
              </div>
              <Download size={16} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReplyBox() {
  return (
    <div className="absolute bottom-0 left-0 right-0 border-t border-[#242029] bg-[#09090b] px-8 py-5">
      <div className="mb-3 flex gap-7">
        <button className="border-b-2 border-[#9b7cff] pb-2.5 text-sm text-white">
          Public Reply
        </button>
        <button className="pb-2.5 text-sm text-[#aaa4b4]">Internal Note</button>
      </div>

      <div className="overflow-hidden rounded-md border border-[#2b2632]">
        <div className="flex h-10 items-center gap-4 border-b border-[#201d25] px-4">
          <Bold size={14} />
          <Italic size={14} />
          <List size={14} />
          <Link size={14} />
        </div>

        <textarea
          placeholder="Enter your response..."
          className="h-[120px] w-full resize-none border-0 bg-[#09090b] p-4 text-sm text-white outline-none placeholder:text-[#3f3a46]"
        />

        <div className="flex items-center justify-between px-4 py-3">
          <Paperclip size={15} />
          <button className="flex h-9 items-center gap-2 rounded-md bg-[#9b7cff] px-4 text-sm text-white">
            <Send size={13} /> Send Response
          </button>
        </div>
      </div>
    </div>
  );
}

function Property({
  label,
  value,
  danger,
  icon,
}: {
  label: string;
  value: string;
  danger?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <span className="text-xs text-[#85808e]">{label}</span>
      <div className="mt-2 flex h-10 items-center gap-2.5 rounded border border-[#2c2733] bg-[#141318] px-3">
        {danger ? <b className="text-[#ff786e]">!</b> : icon}
        <strong className="text-sm">{value}</strong>
        <span className="ml-auto text-[#77717f]">⌄</span>
      </div>
    </div>
  );
}