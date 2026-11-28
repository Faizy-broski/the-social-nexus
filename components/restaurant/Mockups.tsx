import Image from "next/image";
import { Check, Search } from "lucide-react";

/**
 * Product mockups drawn in markup. Each sets its font size from its own width
 * (container query units), so everything inside scales together at any size.
 * All figures are illustrative sample data, and labelled as such.
 */

const BURGER = "/restaurant-platform/burger-menu.webp";

function Photo({ className }: { className: string }) {
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <Image src={BURGER} alt="" fill sizes="300px" className="object-cover" />
    </span>
  );
}

function Screen({
  children,
  base,
  className = "",
}: {
  children: React.ReactNode;
  /** Font size as a share of the mockup's width. */
  base: number;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={`[container-type:inline-size] ${className}`}>
      <div style={{ fontSize: `${base}cqw` }} className="leading-snug text-[#151e1d]">
        {children}
      </div>
    </div>
  );
}

export function DashboardMock() {
  const bars = [42, 61, 55, 78, 66, 92, 74, 58, 81, 69, 88, 76];
  return (
    <Screen base={2.2}>
      <div className="flex overflow-hidden rounded-[1.2em] border-[0.6em] border-[#151e1d] bg-white shadow-[0_2em_4em_-1.5em_rgba(21,30,29,0.45)]">
        <div className="w-[22%] space-y-[0.8em] bg-[#f0f4f3] p-[1.1em]">
          <b className="text-[1.5em]">tsn.</b>
          {["Overview", "Orders", "Menu", "Reports", "Customers"].map((item, i) => (
            <div
              key={item}
              className={`rounded-[0.4em] px-[0.6em] py-[0.35em] ${i === 0 ? "bg-white font-bold" : "text-[#566261]"}`}
            >
              {item}
            </div>
          ))}
        </div>
        <div className="flex-1 p-[1.3em]">
          <div className="flex justify-between">
            <b className="text-[1.25em]">Restaurant overview</b>
            <span className="rounded-full bg-[#e9f8f3] px-[0.7em] text-[0.85em]">Sample data</span>
          </div>
          <div className="mt-[1em] grid grid-cols-3 gap-[0.8em]">
            {[
              ["Today’s sales", "£1,248.50"],
              ["Total orders", "86"],
              ["Average order", "£14.52"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-[0.6em] border border-[#dfe7e5] p-[0.8em]">
                <div className="text-[0.85em] text-[#566261]">{label}</div>
                <b className="text-[1.5em]">{value}</b>
              </div>
            ))}
          </div>
          <div className="mt-[1em] flex h-[9em] items-end gap-[0.5em] rounded-[0.6em] border border-[#dfe7e5] p-[0.8em]">
            {bars.map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}%` }}
                className={`flex-1 rounded-t-[0.2em] ${i % 3 === 2 ? "bg-[#b9e4ea]" : "bg-[#3bb3c2]"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function PhoneMock({ confirmed = false }: { confirmed?: boolean }) {
  return (
    <Screen base={6.2}>
      <div className="overflow-hidden rounded-[2.4em] border-[0.55em] border-[#151e1d] bg-white shadow-[0_2em_4em_-1.5em_rgba(21,30,29,0.5)]">
        <div className="flex h-[29em] flex-col p-[1em]">
          <div className="flex justify-between text-[0.75em] font-bold">
            <span>9:41</span>
            <span>●●●</span>
          </div>
          <b className="mt-[0.7em] text-[1.35em]">The Good Bun</b>
          {confirmed ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <span className="flex h-[4.5em] w-[4.5em] items-center justify-center rounded-full bg-[#e9f8f3]">
                <Check className="h-[2.4em] w-[2.4em] text-[#1f6f7a]" />
              </span>
              <b className="mt-[1em] text-[1.4em]">You’re all set!</b>
              <span className="mt-[0.4em] text-[#566261]">Order #1042 is with the kitchen.</span>
            </div>
          ) : (
            <>
              <Photo className="mt-[0.8em] h-[11em] rounded-[0.9em]" />
              <b className="mt-[0.8em] text-[1.15em]">The Classic Burger</b>
              <span className="text-[#566261]">Brioche bun, our signature sauce</span>
              <b className="mt-[0.4em]">£9.50</b>
              <div className="mt-auto flex justify-between rounded-[0.8em] bg-[#151e1d] px-[1em] py-[0.8em] font-bold text-white">
                <span>View basket</span>
                <span>£9.50</span>
              </div>
            </>
          )}
        </div>
      </div>
    </Screen>
  );
}

export function PosMock() {
  return (
    <Screen base={2.7}>
      <div className="overflow-hidden rounded-[1.4em] border-[0.7em] border-[#2b3736] bg-white shadow-[0_2em_4em_-1.5em_rgba(21,30,29,0.5)]">
        <div className="flex justify-between border-b border-[#dfe7e5] px-[1.2em] py-[0.7em]">
          <b>tsn. Point of Sale</b>
          <span className="text-[0.85em] text-[#566261]">Sample data</span>
        </div>
        <div className="flex gap-[1em] p-[1.2em]">
          <div className="grid flex-1 grid-cols-2 gap-[0.8em]">
            {["Classic Burger", "Double Smash", "Burger & Fries", "Meal Deal"].map((item) => (
              <div key={item} className="overflow-hidden rounded-[0.6em] border border-[#dfe7e5]">
                <Photo className="h-[5em]" />
                <div className="p-[0.5em] text-[0.9em] font-bold">{item}</div>
              </div>
            ))}
          </div>
          <div className="flex w-[38%] flex-col">
            <b>Current order #1042</b>
            <div className="mt-[0.8em] flex justify-between border-b border-[#dfe7e5] pb-[0.5em]">
              <span>Classic Burger</span>
              <span>£9.50</span>
            </div>
            <div className="mt-[0.5em] flex justify-between border-b border-[#dfe7e5] pb-[0.5em]">
              <span>Fries</span>
              <span>£3.50</span>
            </div>
            <div className="mt-auto flex justify-between text-[1.2em] font-extrabold">
              <span>Total</span>
              <span>£13.00</span>
            </div>
            <div className="mt-[0.7em] rounded-[0.6em] bg-[#3bb3c2] py-[0.7em] text-center font-bold">
              Take payment
            </div>
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function WebsiteMock() {
  return (
    <Screen base={2.5}>
      <div className="overflow-hidden rounded-[1.1em] bg-white shadow-[0_2em_4em_-1.5em_rgba(21,30,29,0.4)]">
        <div className="flex items-center gap-[0.5em] bg-[#f0f4f3] px-[1em] py-[0.7em]">
          <span className="h-[0.7em] w-[0.7em] rounded-full bg-[#c9d4d2]" />
          <span className="h-[0.7em] w-[0.7em] rounded-full bg-[#c9d4d2]" />
          <span className="ml-[1em] flex flex-1 items-center gap-[0.5em] rounded-full bg-white px-[1em] py-[0.2em] text-[0.85em] text-[#566261]">
            <Search className="h-[1em] w-[1em]" /> your-restaurant.co.uk
          </span>
        </div>
        <div className="flex justify-between px-[1.4em] py-[0.8em]">
          <b className="text-[1.3em]">The Good Bun.</b>
          <span className="text-[#566261]">Menu&emsp;Our story&emsp;Basket (0)</span>
        </div>
        <div className="relative h-[13em]">
          <Image src={BURGER} alt="" fill sizes="600px" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-black/70 to-transparent" />
          <b className="absolute bottom-[0.8em] left-[0.8em] text-[2.4em] leading-[1.05] text-white">
            A little messy.
            <br />A lot delicious.
          </b>
        </div>
        <div className="grid grid-cols-3 gap-[0.9em] p-[1.4em]">
          {["The Classic", "Double Smash", "Meal Deal"].map((item) => (
            <div key={item} className="rounded-[0.6em] border border-[#dfe7e5] p-[0.8em]">
              <b>{item}</b>
              <div className="text-[0.85em] text-[#566261]">Made fresh for you.</div>
            </div>
          ))}
        </div>
      </div>
    </Screen>
  );
}

export function KitchenMock() {
  const tickets = [
    { id: "#1042", time: "02:34", mode: "Collection", head: "#bfeee0", state: "In preparation" },
    { id: "#1043", time: "04:12", mode: "Delivery", head: "#ffd7c2", state: "In preparation" },
    { id: "#1044", time: "01:48", mode: "Dine-in", head: "#e6f09c", state: "Ready to serve" },
  ];
  return (
    <Screen base={2.5}>
      <div className="rounded-[1.2em] bg-[#24302f] p-[1.2em] shadow-[0_2em_4em_-1.5em_rgba(21,30,29,0.6)]">
        <div className="flex justify-between text-white">
          <b>Kitchen display</b>
          <span className="text-[0.85em] opacity-70">Sample data</span>
        </div>
        <div className="mt-[1em] grid grid-cols-3 gap-[0.8em]">
          {tickets.map((t) => (
            <div key={t.id} className="overflow-hidden rounded-[0.6em] bg-white">
              <div style={{ background: t.head }} className="flex justify-between px-[0.7em] py-[0.6em] font-extrabold">
                <span>{t.id}</span>
                <span>{t.time}</span>
              </div>
              <div className="space-y-[0.4em] p-[0.7em]">
                <div className="text-[0.85em] text-[#566261]">{t.mode} · 12:45</div>
                <div>1 × Classic Burger</div>
                <div className="text-[0.85em] text-[#a2461b]">No onions</div>
                <div>1 × Fries</div>
                <div>1 × Soft Drink</div>
                <div className="rounded-[0.4em] bg-[#f0f4f3] py-[0.4em] text-center text-[0.85em] font-bold">
                  {t.state}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Screen>
  );
}

export function HandoverMock() {
  return (
    <Screen base={4}>
      <div className="rounded-[1.4em] bg-white p-[1.8em] shadow-[0_2em_4em_-1.5em_rgba(21,30,29,0.4)]">
        <div className="flex items-baseline justify-between">
          <b className="text-[2.2em]">#1042</b>
          <span className="rounded-full bg-[#e6f09c] px-[0.9em] py-[0.3em] font-extrabold">Ready</span>
        </div>
        <div className="mt-[1.2em] space-y-[0.9em]">
          {["Order received", "Preparing your order", "Ready for collection"].map((step) => (
            <div key={step} className="flex items-center gap-[0.8em]">
              <span className="flex h-[1.8em] w-[1.8em] items-center justify-center rounded-full bg-[#3bb3c2]">
                <Check className="h-[1.1em] w-[1.1em]" />
              </span>
              <b>{step}</b>
            </div>
          ))}
        </div>
      </div>
    </Screen>
  );
}
