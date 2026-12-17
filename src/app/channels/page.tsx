type Category = "VIDEO" | "SOCIAL" | "CODE" | "CONTACT";
type ChannelStatus = "active" | "coming-soon" | "In Progress";

interface ChannelItem {
  id: string;
  name: string;
  handle: string;
  category: Category;
  description: string;
  href: string; // external URL ("https://...") or "mailto:..."
  status?: ChannelStatus; // defaults to "active"
}

// To add a channel: append an object to CHANNELS (order = display order, the
// index is generated automatically). Replace `href` and `handle` with your own
// links. Set `status: "coming-soon"` to show a muted, non-clickable slot.
const CHANNELS: ChannelItem[] = [
  {
    id: "youtube",
    name: "YouTube",
    handle: "@tbob",
    category: "VIDEO",
    description: "Just a place where I post my work and some other stuff :)",
    href: "https://www.youtube.com/channel/UCFen86nby5BoWw-rvO4N7jA",
    status: "active",
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "In progress...",
    category: "SOCIAL",
    description: "In progress...",
    href: "",
    status: "In Progress",
  },
  {
    id: "github",
    name: "GitHub",
    handle: "github.com/tbob",
    category: "CODE",
    description: "Idk you can juast look at my code if you want :)",
    href: "https://github.com/VojtisekParecek",
    status: "active",
  },
  {
    id: "discord",
    name: "Discord",
    handle: "—",
    category: "SOCIAL",
    description: "In progress...",
    href: "",
    status: "coming-soon",
  },
  {
    id: "email",
    name: "Email",
    handle: "tbobsupport@gmail.com",
    category: "CONTACT",
    description: "Ask for a project :)",
    href: "mailto:tbobsupport@gmail.com",
    status: "active",
  },
];

const LABEL = "font-mono uppercase tracking-[0.2em]";

const pad = (n: number) => String(n + 1).padStart(2, "0");

function CardBody({
  item,
  index,
  muted,
}: {
  item: ChannelItem;
  index: number;
  muted: boolean;
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`${LABEL} text-[10px] ${muted ? "text-zinc-700" : "text-zinc-500"}`}>
            {pad(index)}
          </span>
          <span className={`${LABEL} text-[10px] ${muted ? "text-zinc-700" : "text-zinc-500"}`}>
            {item.category}
          </span>
        </div>
        {muted ? (
          <span
            className={`${LABEL} rounded-sm border border-zinc-800 px-2 py-0.5 text-[10px] text-zinc-600`}
          >
            Coming Soon
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="font-mono text-base text-zinc-500 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FF4D00] group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:text-[#FF4D00]"
          >
            ↗
          </span>
        )}
      </div>

      <div className="mt-12">
        <h3
          className={`text-xl font-semibold tracking-tight ${
            muted ? "text-zinc-600" : "text-zinc-100"
          }`}
        >
          {item.name}
        </h3>
        <p className={`mt-1 font-mono text-xs ${muted ? "text-zinc-700" : "text-zinc-500"}`}>
          {item.handle}
        </p>
        <p className={`mt-4 text-sm ${muted ? "text-zinc-600" : "text-zinc-400"}`}>
          {item.description}
        </p>
      </div>
    </>
  );
}

function Card({ item, index }: { item: ChannelItem; index: number }) {
  const muted = (item.status ?? "active") === "coming-soon" || !item.href;

  if (muted) {
    return (
      <div
        aria-disabled="true"
        className="block cursor-default rounded-sm border border-dashed border-zinc-800 bg-[#141418]/60 p-6 opacity-70"
      >
        <CardBody item={item} index={index} muted />
      </div>
    );
  }

  const external = item.href.startsWith("http");

  return (
    <a
      href={item.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group block rounded-sm border border-zinc-800/90 bg-[#141418] p-6 transition-colors duration-200 hover:border-[#FF4D00] focus-visible:border-[#FF4D00] focus-visible:outline-none"
    >
      <CardBody item={item} index={index} muted={false} />
    </a>
  );
}

export default function Channels() {
  const email = CHANNELS.find((c) => c.id === "email");

  return (
    <main className="min-h-screen px-8 pb-24 pt-28 md:px-16">
      <header>
        <p className={`${LABEL} text-xs text-[#FF4D00]`}>Channels</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-100 md:text-5xl">
          Links
        </h1>
        <p className="mt-3 max-w-md text-sm text-zinc-500">
          Where the work gets posted, and how to reach me.
        </p>
      </header>

      <section className="mt-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {CHANNELS.map((item, i) => (
            <Card key={item.id} item={item} index={i} />
          ))}
        </div>
      </section>

      <footer className="mt-16 flex flex-col gap-2 border-t border-zinc-800/90 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className={`${LABEL} text-[10px] text-zinc-500`}>
          Replies usually within a few days
        </p>
        {email && (
          <a
            href={email.href}
            className="font-mono text-xs text-zinc-400 transition-colors duration-200 hover:text-[#FF4D00] focus-visible:text-[#FF4D00] focus-visible:outline-none"
          >
            {email.handle}
          </a>
        )}
      </footer>
    </main>
  );
}