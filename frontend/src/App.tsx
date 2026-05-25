import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { parseEther, formatEther } from "viem";

const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#fbbf24";

const ABI = [
  { name: "post", type: "function", stateMutability: "payable", inputs: [{ name: "title", type: "string" }, { name: "description", type: "string" }, { name: "category", type: "string" }], outputs: [{ type: "uint256" }] },
  { name: "take", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },
  { name: "complete", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },
  { name: "cancel", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },
  { name: "getGig", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }], outputs: [{ type: "tuple", components: [{ name: "poster", type: "address" }, { name: "worker", type: "address" }, { name: "title", type: "string" }, { name: "description", type: "string" }, { name: "category", type: "string" }, { name: "reward", type: "uint256" }, { name: "status", type: "uint8" }, { name: "createdAt", type: "uint256" }] }] },
  { name: "getOpen", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ type: "tuple[]", components: [{ name: "poster", type: "address" }, { name: "worker", type: "address" }, { name: "title", type: "string" }, { name: "description", type: "string" }, { name: "category", type: "string" }, { name: "reward", type: "uint256" }, { name: "status", type: "uint8" }, { name: "createdAt", type: "uint256" }] }] },
  { name: "getMyPosted", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256[]" }] },
  { name: "getMyTaken", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256[]" }] },
  { name: "totalGigs", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

const STATUS = ["Open", "Taken", "Completed", "Cancelled"];
const STATUS_COLOR = ["#065f46", "#1e3a5f", "#4a1f6a", "#450a0a"];
const STATUS_TEXT = ["#34d399", "#38bdf8", "#a78bfa", "#fb7185"];

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#080b14", color: "#e2e8f0", fontFamily: "Inter,sans-serif", padding: "24px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  title: { fontSize: 24, fontWeight: 700, color: ACCENT },
  tabs: { display: "flex", gap: 8, marginBottom: 24 },
  tab: (a: boolean) => ({ padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer", background: a ? ACCENT : "#1e2533", color: a ? "#000" : "#94a3b8", fontWeight: 600 }),
  card: { background: "#111827", borderRadius: 12, padding: 20, marginBottom: 16, border: "1px solid #1e2533" },
  label: { display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 },
  input: { width: "100%", background: "#1e2533", border: "1px solid #374151", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, boxSizing: "border-box" as const, marginBottom: 14 },
  btn: { background: ACCENT, color: "#000", border: "none", borderRadius: 8, padding: "8px 16px", fontWeight: 700, cursor: "pointer", fontSize: 13, marginRight: 8 },
};

type Gig = { poster: string; worker: string; title: string; description: string; category: string; reward: bigint; status: number };

function GigCard({ gig, idx }: { gig: Gig; idx: number }) {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading } = useWaitForTransactionReceipt({ hash });
  const st = Number(gig.status);
  const isPoster = address?.toLowerCase() === gig.poster.toLowerCase();
  const isWorker = address?.toLowerCase() === gig.worker.toLowerCase();
  return (
    <div style={s.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <span style={{ fontWeight: 700 }}>{gig.title}</span>
          <span style={{ marginLeft: 8, fontSize: 11, padding: "2px 8px", borderRadius: 12, background: STATUS_COLOR[st], color: STATUS_TEXT[st] }}>{STATUS[st]}</span>
        </div>
        <span style={{ color: ACCENT, fontWeight: 700 }}>{formatEther(gig.reward)} ETH</span>
      </div>
      <div style={{ fontSize: 13, color: "#94a3b8", margin: "6px 0" }}>{gig.description}</div>
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10 }}>Category: {gig.category} • Posted by {gig.poster.slice(0, 8)}...</div>
      <div style={{ display: "flex", gap: 8 }}>
        {st === 0 && !isPoster && <button style={{ ...s.btn, opacity: isPending || isLoading ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "take", args: [BigInt(idx)] })} disabled={isPending || isLoading}>Take Gig</button>}
        {st === 1 && isPoster && <button style={{ ...s.btn, background: "#4ade80", opacity: isPending || isLoading ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "complete", args: [BigInt(idx)] })} disabled={isPending || isLoading}>Mark Complete</button>}
        {st === 0 && isPoster && <button style={{ ...s.btn, background: "#fb7185", opacity: isPending || isLoading ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "cancel", args: [BigInt(idx)] })} disabled={isPending || isLoading}>Cancel</button>}
        {st === 1 && isWorker && <span style={{ fontSize: 12, color: "#64748b" }}>Awaiting completion by poster</span>}
      </div>
    </div>
  );
}

export default function App() {
  const { isConnected } = useAccount();
  const [tab, setTab] = useState<"browse" | "post" | "mine">("browse");
  const [form, setForm] = useState({ title: "", description: "", category: "Design", reward: "0.01" });
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: confirming } = useWaitForTransactionReceipt({ hash });
  const { data: openGigs } = useReadContract({ address: ADDR, abi: ABI, functionName: "getOpen", args: [20n] });
  const { data: posted } = useReadContract({ address: ADDR, abi: ABI, functionName: "getMyPosted" });
  const { data: taken } = useReadContract({ address: ADDR, abi: ABI, functionName: "getMyTaken" });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalGigs" });

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <div style={s.title}>💼 GigBoard</div>
          <div style={{ fontSize: 13, color: "#64748b" }}>Post & earn micro-gigs • {total?.toString() ?? 0} gigs</div>
        </div>
        <ConnectButton />
      </div>
      {!isConnected ? <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>Connect wallet to post or take gigs</div> : (
        <>
          <div style={s.tabs}>
            {(["browse", "post", "mine"] as const).map(t => <button key={t} style={s.tab(tab === t)} onClick={() => setTab(t)}>{t === "browse" ? "Open Gigs" : t === "post" ? "Post Gig" : "My Gigs"}</button>)}
          </div>
          {tab === "browse" && <div>{(openGigs as Gig[])?.length ? (openGigs as Gig[]).map((g, i) => <GigCard key={i} gig={g} idx={Number(total ?? 0) - 1 - i} />) : <div style={{ color: "#64748b", padding: 20 }}>No open gigs</div>}</div>}
          {tab === "mine" && (
            <div>
              <h3 style={{ color: "#94a3b8", marginBottom: 12 }}>Posted</h3>
              {(posted as bigint[])?.map((id, i) => {
                const [, gigs] = [null, openGigs];
                return <div key={i} style={{ color: "#64748b", padding: 8 }}>Gig #{id.toString()}</div>;
              }) ?? <div style={{ color: "#64748b" }}>None posted</div>}
              <h3 style={{ color: "#94a3b8", margin: "16px 0 12px" }}>Taken</h3>
              {(taken as bigint[])?.length ? (taken as bigint[]).map(id => <div key={id.toString()} style={{ color: "#64748b", padding: 8 }}>Gig #{id.toString()}</div>) : <div style={{ color: "#64748b" }}>None taken</div>}
            </div>
          )}
          {tab === "post" && (
            <div style={s.card}>
              <label style={s.label}>Title</label>
              <input style={s.input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="What needs to be done?" />
              <label style={s.label}>Description</label>
              <textarea style={{ ...s.input, minHeight: 80, resize: "vertical" as const }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the task in detail..." />
              <label style={s.label}>Category</label>
              <select style={s.input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {["Design", "Development", "Writing", "Marketing", "Research", "Other"].map(c => <option key={c}>{c}</option>)}
              </select>
              <label style={s.label}>Reward (ETH)</label>
              <input type="number" style={s.input} value={form.reward} onChange={e => setForm({ ...form, reward: e.target.value })} step="0.001" />
              <button style={{ ...s.btn, opacity: (isPending || confirming) ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "post", args: [form.title, form.description, form.category], value: parseEther(form.reward || "0") })} disabled={isPending || confirming}>
                {isPending || confirming ? "Posting..." : "Post Gig"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
