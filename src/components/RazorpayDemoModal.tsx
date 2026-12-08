"use client";

import { useState } from "react";
import { Building2, CheckCircle2, CreditCard, ShieldCheck, Smartphone, X, AlertTriangle } from "lucide-react";

interface RazorpayDemoModalProps {
  orderId: string;
  amountRupees: number;
  passType: string;
  customerName: string;
  customerEmail: string;
  onSuccess: (result: { orderId: string; paymentId: string }) => void;
  onClose: () => void;
}

type PayMethod = "upi" | "card" | "netbanking";

export function RazorpayDemoModal({
  orderId,
  amountRupees,
  passType,
  customerName,
  customerEmail,
  onSuccess,
  onClose,
}: RazorpayDemoModalProps) {
  const [method, setMethod] = useState<PayMethod>("upi");
  const [processing, setProcessing] = useState(false);
  const [failedMsg, setFailedMsg] = useState<string | null>(null);
  const [upiId, setUpiId] = useState("nevermore@okaxis");
  const [bank, setBank] = useState("HDFC Bank");

  const handleDemoPay = async () => {
    setFailedMsg(null);
    setProcessing(true);
    try {
      await new Promise((r) => setTimeout(r, 850));
      const paymentId = `pay_demo_${Math.random().toString(36).slice(2, 10)}`;
      const res = await fetch("/api/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "demo",
          orderId,
          paymentId,
          signature: "demo_signature",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setFailedMsg(data.error || "Demo verification failed.");
        setProcessing(false);
        return;
      }
      onSuccess({ orderId, paymentId });
    } catch {
      setFailedMsg("Network error while verifying demo payment.");
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#0e0b16] border border-purple-500/40 overflow-hidden shadow-2xl">
        {/* Merchant Header (Razorpay-style) */}
        <div className="bg-gradient-to-r from-[#2b1055] via-[#4c1d95] to-[#881337] px-5 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-[family-name:var(--font-cinzel)] font-bold text-base tracking-wider text-white">
                IGNITIA&apos;27
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 font-[family-name:var(--font-jetbrains-mono)] text-[9px] font-bold uppercase tracking-widest">
                DEMO MODE
              </span>
            </div>
            <div className="text-xs text-white/75 mt-0.5 truncate max-w-[260px]">
              {passType}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] text-white/60 font-[family-name:var(--font-jetbrains-mono)]">
                PAYABLE
              </div>
              <div className="text-lg font-bold text-white">₹{amountRupees}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Order & Customer Summary */}
          <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-xs space-y-1">
            <div className="flex justify-between text-white/60">
              <span>Paying as</span>
              <span className="text-white font-medium">{customerName}</span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Email</span>
              <span className="text-white/85">{customerEmail}</span>
            </div>
            <div className="flex justify-between text-white/60 font-[family-name:var(--font-jetbrains-mono)] text-[11px]">
              <span>Order ID</span>
              <span className="text-purple-300">{orderId}</span>
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "upi" as const, label: "UPI", icon: Smartphone },
              { id: "card" as const, label: "Card", icon: CreditCard },
              { id: "netbanking" as const, label: "Netbanking", icon: Building2 },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-[family-name:var(--font-jetbrains-mono)] flex items-center justify-center gap-1.5 transition ${
                  method === id
                    ? "bg-purple-500/20 border-purple-400 text-white"
                    : "bg-black/30 border-white/10 text-white/60 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Method-specific Demo Inputs */}
          {method === "upi" && (
            <div>
              <label className="block text-[10px] font-[family-name:var(--font-jetbrains-mono)] uppercase tracking-[0.18em] text-white/55 mb-1.5">
                Demo UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-purple-400"
              />
            </div>
          )}

          {method === "card" && (
            <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-xs text-white/70 space-y-1">
              <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-purple-300 uppercase">
                Razorpay Test Card (Demo)
              </div>
              <div>Card: 4111 •••• •••• 1111 &nbsp;|&nbsp; Exp: 12/29 &nbsp;|&nbsp; CVV: 123</div>
            </div>
          )}

          {method === "netbanking" && (
            <div>
              <label className="block text-[10px] font-[family-name:var(--font-jetbrains-mono)] uppercase tracking-[0.18em] text-white/55 mb-1.5">
                Select Demo Bank
              </label>
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-purple-400"
              >
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="State Bank of India">State Bank of India</option>
                <option value="Axis Bank">Axis Bank</option>
              </select>
            </div>
          )}

          {failedMsg && (
            <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-3.5 py-2.5 text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{failedMsg}</span>
            </div>
          )}

          {/* Demo Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={handleDemoPay}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:brightness-110 transition disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{processing ? "Processing Demo Payment..." : `Pay ₹${amountRupees} (Demo Success)`}</span>
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => setFailedMsg("Simulated payment failure. Retry with Demo Success to issue your pass.")}
              className="w-full py-2 rounded-full bg-white/5 border border-white/10 text-white/65 hover:text-white text-[11px] font-[family-name:var(--font-jetbrains-mono)] uppercase tracking-[0.14em] transition"
            >
              Simulate Payment Failure
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/45 font-[family-name:var(--font-jetbrains-mono)]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Demo Gateway • Ready for Razorpay API Keys</span>
          </div>
        </div>
      </div>
    </div>
  );
}
