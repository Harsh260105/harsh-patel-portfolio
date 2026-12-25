import React, { useRef } from "react";
import { SNAP, useScene } from "../motion/core";
import PauseButton from "../motion/PauseButton";

/*
  Product "screens" drawn in code and framed like chunky app windows.
  Labels come from the project's own description; shapes are illustrative.
  The markup is the finished screen. Each *Scene function animates it (see
  useScene) by replaying how it got there: [element, [[ms, props, easing], …]].
*/

const LIFT = "cubic-bezier(0.4, 0, 0.6, 1)";
const GLIDE = "cubic-bezier(0.5, 0, 0.15, 1)";
const move = ([x, y], rest = "") => `translate(${x}px, ${y}px) ${rest}`;

export const Window = ({ title, dark = false, children, className = "", live = false }) => (
  <div className={`overflow-hidden rounded-2xl border-[3px] border-ink shadow-hard-lg ${dark ? "bg-ink" : "bg-cream"} ${className}`}>
    <div className={`flex items-center gap-2 border-b-[3px] border-ink px-4 py-2.5 ${dark ? "bg-[#1f1f1f]" : "bg-paper"}`}>
      <span className="h-3 w-3 rounded-full border-2 border-ink bg-tangerine" />
      <span className="h-3 w-3 rounded-full border-2 border-ink bg-lime" />
      <span className="h-3 w-3 rounded-full border-2 border-ink bg-cobalt" />
      <span className={`ml-2 truncate font-mono text-xs font-bold ${dark ? "text-cream/70" : "text-muted"}`}>{title}</span>
      {live && <PauseButton className="-my-1 ml-auto" />}
    </div>
    <div className="aspect-[16/10]">{children}</div>
  </div>
);

const Bar = ({ w = "100%", className = "bg-ink/15" }) => (
  <span className={`block h-2 rounded-full ${className}`} style={{ width: w }} />
);

// One candidate card goes from Applications through Interviews to Offers.
const pipelineScene = ({ q, at }) => {
  const card = q("offer");
  const from = at(card, q("app"));
  const mid = at(card, q("interview"));
  mid[1] += card.offsetHeight + 6;
  const home = [0, 0];
  return [
    [
      card,
      [
        [0, { opacity: 1, transform: move(from) }],
        [1000, { opacity: 1, transform: move(from) }, LIFT],
        [1250, { opacity: 1, transform: move(from, "rotate(-5deg) scale(1.1)") }, GLIDE],
        [1950, { opacity: 1, transform: move(mid, "rotate(4deg) scale(1.1)") }, SNAP],
        [2200, { opacity: 1, transform: move(mid) }],
        [3700, { opacity: 1, transform: move(mid) }, LIFT],
        [3950, { opacity: 1, transform: move(mid, "rotate(-5deg) scale(1.1)") }, GLIDE],
        [4650, { opacity: 1, transform: move(home, "rotate(4deg) scale(1.1)") }, SNAP],
        [4900, { opacity: 1, transform: move(home) }],
        [7900, { opacity: 1, transform: move(home) }],
        [8150, { opacity: 0, transform: move(home, "scale(0.8)") }],
        [8151, { opacity: 0, transform: move(from) }],
        [8800, { opacity: 0, transform: move(from) }],
        [8801, { opacity: 1, transform: move(from) }],
      ],
    ],
    [
      q("accepted"),
      [
        [0, { opacity: 0 }],
        [4650, { opacity: 0 }],
        [4900, { opacity: 1 }],
        [8150, { opacity: 1 }],
        [8151, { opacity: 0 }],
      ],
    ],
    // The next application takes the slot the card left.
    [
      q("app"),
      [
        [0, { opacity: 0, transform: "translateY(14px)" }],
        [2500, { opacity: 0, transform: "translateY(14px)" }, SNAP],
        [2850, { opacity: 1, transform: "none" }],
      ],
    ],
  ];
};

const Pipeline = () => {
  const root = useRef(null);
  useScene(root, pipelineScene, 9000);
  const cols = [
    ["Postings", 3],
    ["Applications", 4],
    ["Interviews", 2],
    ["Offers", 1],
  ];
  const tag = { "1:3": "app", "2:1": "interview", "3:0": "offer" };
  return (
    <div ref={root} className="flex h-full">
      <div className="hidden w-[22%] flex-col gap-1.5 border-r-[3px] border-ink bg-paper p-3 sm:flex">
        {["Candidate", "Recruiter", "HR", "Admin"].map((r, i) => (
          <span key={r} className={`rounded-md border-2 border-ink px-2 py-1 text-[10px] font-extrabold uppercase ${i === 1 ? "bg-lime" : "bg-cream"}`}>
            {r}
          </span>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-4 gap-2 p-3">
        {cols.map(([name, n], ci) => (
          <div key={name} className="flex flex-col gap-1.5 rounded-lg border-2 border-ink/20 bg-paper/60 p-1.5">
            <span className="truncate font-mono text-[9px] font-bold uppercase text-muted">{name}</span>
            {Array.from({ length: n }).map((_, i) => (
              <span key={i} data-t={tag[`${ci}:${i}`]} className={`relative flex flex-col gap-1 rounded-md border-2 border-ink bg-cream p-1.5 ${ci === 3 ? "z-10" : ""}`}>
                {ci === 3 && <span data-t="accepted" className="absolute inset-0 rounded-[3px] bg-lime" />}
                <Bar w="80%" className="relative bg-ink/70" />
                <Bar w="55%" className="relative bg-ink/15" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// The receipt is scanned; a slip flies out of it and raises a bar in the chart.
const financeScene = ({ q, at }) => {
  const slip = q("slip");
  const from = at(slip, q("receipt"));
  const to = at(slip, q("bar"));
  return [
    [
      q("scan"),
      [
        [0, { opacity: 0, transform: "translateY(0)" }],
        [500, { opacity: 1, transform: "translateY(0)" }, LIFT],
        [1300, { opacity: 1, transform: "translateY(100%)" }, LIFT],
        [2100, { opacity: 1, transform: "translateY(0)" }],
        [2250, { opacity: 0, transform: "translateY(0)" }],
      ],
    ],
    [
      q("pill"),
      [
        [400, { transform: "scale(1)" }, SNAP],
        [650, { transform: "scale(1.14) rotate(-3deg)" }],
        [2100, { transform: "scale(1.14) rotate(-3deg)" }, SNAP],
        [2350, { transform: "scale(1)" }],
      ],
    ],
    [
      slip,
      [
        [2100, { opacity: 0, transform: move(from, "scale(0.5)") }, SNAP],
        [2450, { opacity: 1, transform: move(from, "scale(1.15) rotate(-6deg)") }],
        [2700, { opacity: 1, transform: move(from, "scale(1.15) rotate(-6deg)") }, GLIDE],
        [3400, { opacity: 1, transform: move(to, "scale(1) rotate(4deg)") }],
        [3550, { opacity: 0, transform: move(to, "scale(0.6)") }],
      ],
    ],
    [
      q("bar"),
      [
        [0, { transform: "scaleY(0.3)" }],
        [3400, { transform: "scaleY(0.3)" }, SNAP],
        [3850, { transform: "scaleY(1)" }],
        [7600, { transform: "scaleY(1)" }, LIFT],
        [7950, { transform: "scaleY(0.3)" }],
      ],
    ],
  ];
};

const Finance = () => {
  const root = useRef(null);
  useScene(root, financeScene, 8000);
  return (
    <div ref={root} className="relative grid h-full grid-cols-[0.8fr_1.2fr] gap-3 p-3">
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-ink bg-paper p-3">
        <div data-t="receipt" className="relative flex w-[70%] flex-col gap-1.5 overflow-hidden rounded-md border-2 border-ink bg-cream p-2 [clip-path:polygon(0_0,100%_0,100%_92%,90%_100%,80%_92%,70%_100%,60%_92%,50%_100%,40%_92%,30%_100%,20%_92%,10%_100%,0_92%)]">
          <Bar w="60%" className="bg-ink/70" />
          <Bar /><Bar w="70%" /><Bar w="85%" /><Bar w="40%" />
          <span data-t="scan" className="absolute inset-0 border-t-4 border-lime bg-gradient-to-b from-lime/50 to-transparent to-40% opacity-0" />
        </div>
        <span data-t="pill" className="rounded-full border-2 border-ink bg-lime px-2 py-0.5 font-mono text-[9px] font-bold uppercase">Receipt scan</span>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-1 items-end gap-1.5 rounded-xl border-2 border-ink bg-cream p-2.5">
          {[40, 65, 35, 80, 55, 92, 70].map((h, i) => (
            <span key={i} data-t={i === 5 ? "bar" : undefined} className={`flex-1 origin-bottom rounded-t-md border-2 border-ink ${i === 5 ? "bg-tangerine" : "bg-cobalt"}`} style={{ height: `${h}%` }} />
          ))}
        </div>
        {["Budget alert", "Monthly report", "Recurring"].map((l, i) => (
          <div key={l} className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream px-2 py-1">
            <span className={`h-2.5 w-2.5 rounded-full border-2 border-ink ${["bg-tangerine", "bg-lime", "bg-cobalt"][i]}`} />
            <span className="font-mono text-[9px] font-bold uppercase">{l}</span>
          </div>
        ))}
      </div>
      <span data-t="slip" className="absolute left-0 top-0 flex w-12 flex-col gap-1 rounded-md border-2 border-ink bg-cream p-1.5 opacity-0" aria-hidden="true">
        <Bar w="85%" className="bg-ink/70" />
        <Bar w="55%" />
      </span>
    </div>
  );
};

// A question comes in, a listing drops onto the map, and the chat carries on.
const bubble = (t) => [
  [t, { opacity: 0, transform: "translateY(12px) scale(0.7)" }, SNAP],
  [t + 320, { opacity: 1, transform: "none" }],
  [8500, { opacity: 1, transform: "none" }],
  [8800, { opacity: 0, transform: "none" }],
  [8801, { opacity: 0, transform: "translateY(12px) scale(0.7)" }],
];
const listingsScene = ({ q }) => [
  [q("chat-1"), bubble(400)],
  [
    q("pin"),
    [
      [1500, { opacity: 0, translate: "0 -70px" }, "cubic-bezier(0.5, 0, 1, 0.6)"],
      [1850, { opacity: 1, translate: "0 0" }, "ease-out"],
      [2000, { opacity: 1, translate: "0 -14px" }, "ease-in"],
      [2150, { opacity: 1, translate: "0 0" }],
      [8500, { opacity: 1, translate: "0 0" }],
      [8800, { opacity: 0, translate: "0 0" }],
      [8801, { opacity: 0, translate: "0 -70px" }],
    ],
  ],
  [
    q("ping"),
    [
      [1850, { opacity: 0, transform: "scale(0.2)" }],
      [1860, { opacity: 0.9, transform: "scale(0.2)" }, "ease-out"],
      [2700, { opacity: 0, transform: "scale(1)" }],
    ],
  ],
  [q("chat-2"), bubble(2900)],
  [q("chat-3"), bubble(4300)],
];

const Listings = () => {
  const root = useRef(null);
  useScene(root, listingsScene, 9000);
  return (
    <div ref={root} className="grid h-full grid-cols-[1.3fr_1fr] gap-3 p-3">
      <div className="relative overflow-hidden rounded-xl border-2 border-ink bg-[#dfe7d2]">
        <div className="absolute inset-0 [background-image:linear-gradient(#fff_3px,transparent_3px),linear-gradient(90deg,#fff_3px,transparent_3px)] [background-size:38px_38px]" />
        <span data-t="ping" className="absolute left-[58%] top-[52%] -ml-7 -mt-4 h-8 w-14 rounded-[50%] border-[3px] border-tangerine opacity-0" aria-hidden="true" />
        {[[22, 30, "bg-cream"], [58, 52, "bg-tangerine"], [70, 22, "bg-cream"], [34, 70, "bg-cream"]].map(([x, y, c], i) => (
          <span key={i} data-t={i === 1 ? "pin" : undefined} className={`absolute grid h-6 w-6 -translate-x-1/2 -translate-y-full place-items-center rounded-full rounded-bl-none border-2 border-ink ${c} -rotate-45`} style={{ left: `${x}%`, top: `${y}%` }} />
        ))}
      </div>
      <div className="flex flex-col gap-2 rounded-xl border-2 border-ink bg-paper p-2">
        <span className="font-mono text-[9px] font-bold uppercase text-muted">Chat</span>
        <span data-t="chat-1" className="max-w-[80%] origin-bottom-left rounded-lg rounded-bl-none border-2 border-ink bg-cream p-1.5"><Bar w="90%" /></span>
        <span data-t="chat-2" className="ml-auto w-[65%] origin-bottom-right rounded-lg rounded-br-none border-2 border-ink bg-lime p-1.5"><Bar w="70%" className="bg-ink/40" /></span>
        <span data-t="chat-3" className="max-w-[80%] origin-bottom-left rounded-lg rounded-bl-none border-2 border-ink bg-cream p-1.5"><Bar w="60%" /></span>
        <span className="ml-auto mt-auto flex items-center gap-1 font-mono text-[9px] font-bold text-muted">
          <span className="h-2 w-2 animate-blink rounded-full bg-lime ring-2 ring-ink" /> live
        </span>
      </div>
    </div>
  );
};

// Enroll, collect, lose the server, keep batches on disk, reconnect, drain on ack.
const lineAt = [300, 1500, 2200, 3300, 4100, 6200, 7100];
const TERMINAL = 11000;
const HELD = 4; // batches shown waiting
const terminalScene = ({ q }) => {
  const show = (t) => [
    [t, { opacity: 0 }],
    [t + 1, { opacity: 1 }],
    [10500, { opacity: 1 }],
    [10800, { opacity: 0 }],
  ];
  const row = q("line-1").offsetTop - q("line-0").offsetTop;
  const cursor = (i) => ({ transform: `translateY(${(i - lineAt.length + 1) * row}px)` });
  return [
    ...lineAt.map((t, i) => [q(`line-${i}`), show(t)]),
    [
      q("command"),
      [
        [300, { clipPath: "inset(0 100% 0 0)" }, "steps(34)"],
        [1200, { clipPath: "inset(0 0 0 0)" }],
      ],
    ],
    [
      q("cursor"),
      [[0, cursor(0)], ...lineAt.flatMap((t, i) => (i ? [[t, cursor(i - 1)], [t + 1, cursor(i)]] : [])), [10800, cursor(6)], [10801, cursor(0)]],
    ],
    ...Array.from({ length: HELD }, (_, i) => {
      const drop = 7100 + i * 160;
      return [
        q(`batch-${i}`),
        [
          [4300 + i * 380, { opacity: 0, transform: "translateY(-14px)" }, SNAP],
          [4600 + i * 380, { opacity: 1, transform: "none" }],
          [drop, { opacity: 1, transform: "none" }, GLIDE],
          [drop + 260, { opacity: 0, transform: "translateX(26px)" }],
        ],
      ];
    }),
  ];
};

const Terminal = () => {
  const root = useRef(null);
  useScene(root, terminalScene, TERMINAL);
  const lines = [
    ["$", "telemetry-agent enroll -token ******", "text-cream"],
    ["›", "pinned CA ok · client cert issued", "text-lime"],
    ["›", "collect cpu mem disk battery net", "text-cream/70"],
    ["!", "server unreachable · batch kept on disk", "text-tangerine"],
    ["›", "batch waiting for ack", "text-cream/70"],
    ["›", "reconnected over mTLS · batch sent", "text-cream/70"],
    ["✓", "batch acknowledged", "text-lime"],
  ];
  return (
    <div ref={root} className="relative h-full p-4 font-mono text-[11px] leading-6 sm:text-xs sm:leading-7">
      {lines.map(([p, l, c], i) => (
        <div key={i} data-t={`line-${i}`} className={`flex gap-3 ${c}`}>
          <span className="w-3 shrink-0 text-cream/40">{p}</span>
          <span data-t={i === 0 ? "command" : undefined} className="truncate">{l}</span>
          {i === 4 && (
            <span className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: HELD }, (_, b) => (
                <span key={b} data-t={`batch-${b}`} className="h-3 w-3 border-2 border-tangerine bg-tangerine/40 opacity-0" />
              ))}
            </span>
          )}
        </div>
      ))}
      <span data-t="cursor" className="mt-1 inline-block">
        <span className="block h-4 w-2 animate-blink bg-lime" />
      </span>
    </div>
  );
};

// A request leaves the endpoint, goes through the active adapter, and returns 200.
const gatewayScene = ({ q, at }) => {
  const packet = q("packet");
  const from = at(packet, q("post"));
  const via = at(packet, q("adapter"));
  const to = at(packet, q("ok"));
  return [
    [
      q("post"),
      [
        [500, { transform: "scale(1)" }],
        [620, { transform: "scale(0.82)" }, SNAP],
        [900, { transform: "scale(1)" }],
      ],
    ],
    [
      packet,
      [
        [620, { opacity: 0, transform: move(from, "scale(0.4)") }, SNAP],
        [900, { opacity: 1, transform: move(from, "scale(1)") }, GLIDE],
        [1700, { opacity: 1, transform: move(via, "rotate(90deg)") }],
        [2300, { opacity: 1, transform: move(via, "rotate(90deg)") }, GLIDE],
        [3000, { opacity: 1, transform: move(to, "rotate(180deg)") }],
        [3100, { opacity: 0, transform: move(to, "rotate(180deg) scale(1.6)") }],
      ],
    ],
    [
      q("adapter"),
      [
        [1650, { transform: "none" }, SNAP],
        [1850, { transform: "scale(1.05) rotate(-1deg)" }],
        [2300, { transform: "scale(1.05) rotate(-1deg)" }, SNAP],
        [2550, { transform: "none" }],
      ],
    ],
    [
      q("ok"),
      [
        [0, { opacity: 0.2, transform: "scale(0.94)" }],
        [2950, { opacity: 0.2, transform: "scale(0.94)" }, SNAP],
        [3300, { opacity: 1, transform: "scale(1)" }],
        [6600, { opacity: 1, transform: "scale(1)" }],
        [6950, { opacity: 0.2, transform: "scale(0.94)" }],
      ],
    ],
  ];
};

const Gateway = () => {
  const root = useRef(null);
  useScene(root, gatewayScene, 7000);
  return (
    <div ref={root} className="relative grid h-full grid-cols-2 gap-3 p-3 font-mono text-[10px] sm:text-[11px]">
      <div className="flex flex-col rounded-xl border-2 border-ink bg-paper p-2.5">
        <span className="flex items-center gap-2">
          <span data-t="post" className="rounded border-2 border-ink bg-lime px-1.5 font-bold">POST</span>
          <span className="truncate font-bold">/v1/chat/completions</span>
        </span>
        <pre className="mt-2 overflow-hidden whitespace-pre leading-5 text-muted">{`{
  "model": "gpt-4o-mini",
  "messages": [
    { "role": "user",
      "content": "…" }
  ]
}`}</pre>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-[9px] font-bold uppercase text-muted">Adapters</span>
        {["OpenAI", "Anthropic"].map((a, i) => (
          <span key={a} data-t={i === 0 ? "adapter" : undefined} className={`flex items-center justify-between rounded-lg border-2 border-ink px-2 py-1.5 font-bold ${i === 0 ? "bg-cobalt text-cream" : "border-dashed bg-cream text-muted"}`}>
            {a}
            {i === 0 ? <span className="h-2 w-2 animate-blink rounded-full bg-lime" /> : <span className="text-[9px]">next</span>}
          </span>
        ))}
        <div data-t="ok" className="mt-auto rounded-lg border-2 border-ink bg-cream p-2">
          <span className="font-bold text-ink">200 OK</span>
          <span className="block text-muted">OpenAI-style response</span>
        </div>
      </div>
      <span data-t="packet" className="absolute left-0 top-0 h-4 w-4 rounded-[4px] border-2 border-ink bg-tangerine opacity-0" aria-hidden="true" />
    </div>
  );
};

// A job goes from the outbox to a worker, fails once, backs off, and completes.
const queueScene = ({ q, at }) => {
  const packet = q("packet");
  const [outbox, broker, worker] = ["outbox", "rabbitmq", "worker"].map((n) => at(packet, q(n)));
  const shown = (from, to) => [
    [0, { opacity: from === 0 ? 1 : 0 }],
    ...(from ? [[from, { opacity: 0 }], [from + 1, { opacity: 1 }]] : []),
    [to, { opacity: 1 }],
    [to + 1, { opacity: 0 }],
  ];
  // The row shows one state at a time; "Completed" is what lies underneath.
  const processing = shown(2500, 3500);
  processing.push([5900, { opacity: 0 }], [5901, { opacity: 1 }], [6900, { opacity: 1 }], [6901, { opacity: 0 }]);
  const queued = shown(0, 2500);
  queued.push([9600, { opacity: 0 }], [9900, { opacity: 1 }]);
  return [
    [
      packet,
      [
        [300, { opacity: 0, transform: move(outbox) }],
        [600, { opacity: 1, transform: move(outbox) }, GLIDE],
        [1300, { opacity: 1, transform: move(broker) }],
        [1800, { opacity: 1, transform: move(broker) }, GLIDE],
        [2500, { opacity: 1, transform: move(worker) }],
        [3500, { opacity: 1, transform: move(worker) }, GLIDE],
        [4200, { opacity: 1, transform: move(broker) }],
        [5200, { opacity: 1, transform: move(broker) }, GLIDE],
        [5900, { opacity: 1, transform: move(worker) }],
        [6900, { opacity: 1, transform: move(worker) }],
        [7100, { opacity: 0, transform: move(worker) }],
      ],
    ],
    [q("queued"), queued],
    [q("processing"), processing],
    [q("retrying"), shown(3500, 5900)],
  ];
};

const Queue = () => {
  const root = useRef(null);
  useScene(root, queueScene, 10000);
  // [state shown, colour]; the first row is the job the scene follows.
  const rows = [
    ["Completed", "bg-lime"],
    ["Processing", "bg-cobalt text-cream"],
    ["Retrying", "bg-tangerine"],
    ["Dead letter", "bg-ink text-cream"],
  ];
  return (
    <div ref={root} className="relative flex h-full flex-col gap-2.5 p-3 font-mono">
      <div className="relative flex items-center justify-between">
        <span className="absolute inset-x-4 top-1/2 border-t-2 border-dashed border-ink/40" aria-hidden="true" />
        {/* Before the boxes, so it passes behind their labels. */}
        <span data-t="packet" className="absolute left-0 top-0 h-4 w-4 rounded-[4px] border-2 border-ink bg-tangerine opacity-0" aria-hidden="true" />
        {[["Outbox", "bg-cream"], ["RabbitMQ", "bg-lime"], ["Worker", "bg-cream"]].map(([name, colour]) => (
          <span key={name} data-t={name.toLowerCase()} className={`relative rounded-lg border-2 border-ink px-2.5 py-1.5 text-[10px] font-bold sm:px-4 sm:text-[11px] ${colour}`}>
            {name}
          </span>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 rounded-xl border-2 border-ink bg-paper p-2">
        <span className="flex items-center justify-between text-[9px] font-bold uppercase text-muted">
          Jobs
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 animate-blink rounded-full bg-lime ring-2 ring-ink" /> live
          </span>
        </span>
        {rows.map(([state, colour], i) => (
          <div key={state} className="flex min-h-0 flex-1 items-center gap-2 rounded-md border-2 border-ink bg-cream px-2">
            <span className="flex-1"><Bar w={`${[70, 52, 62, 44][i]}%`} className="bg-ink/60" /></span>
            {i === 3 && <span className="text-[9px] font-bold uppercase underline underline-offset-2">Requeue</span>}
            <span className={`relative w-[5.6rem] shrink-0 rounded-full border-2 border-ink py-px text-center text-[9px] font-bold uppercase ${colour}`}>
              {state}
              {i === 0 && [["queued", "Queued", "bg-cream"], ["processing", "Processing", "bg-cobalt text-cream"], ["retrying", "Retrying", "bg-tangerine"]].map(([t, label, c]) => (
                <span key={t} data-t={t} className={`absolute inset-0 rounded-full py-px opacity-0 ${c}`} aria-hidden="true">{label}</span>
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const byCategory = {
  "Distributed Systems": { C: Queue, title: "job-queue / dashboard" },
  Recruitment: { C: Pipeline, title: "recruitment / pipeline" },
  Finance: { C: Finance, title: "finwise / dashboard" },
  "Real Estate": { C: Listings, title: "urban-axis / listings" },
  Systems: { C: Terminal, title: "telemetry-agent — zsh", dark: true },
  AI: { C: Gateway, title: "llm-gateway / request" },
};

export const ProjectWindow = ({ project, className }) => {
  const { C, title, dark } = byCategory[project.category] || byCategory.Systems;
  return (
    <Window title={title} dark={dark} className={className} live>
      <C />
    </Window>
  );
};
