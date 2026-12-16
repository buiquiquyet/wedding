import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

type WeddingInvitationProps = { guestName: string };

export default function WeddingInvitation({ guestName }: WeddingInvitationProps) {
  const [wish, setWish] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const sendWish = async () => {
    if (wish.trim().length < 2 || sending) return;
    setSending(true);
    try {
      const response = await fetch(`${API}/wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName, message: wish.trim() }),
      });
      if (!response.ok) throw new Error("Không gửi được lời chúc");
      setSent(true);
      setWish("");
    } catch {
      window.alert("Chưa kết nối được máy chủ. Hãy kiểm tra API và MongoDB.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="invitation-screen">
      <div className="invitation-stars" />
      <article className="invitation-card">
        <div className="invitation-emblem">囍</div>
        <p className="invitation-kicker">TRÂN TRỌNG KÍNH MỜI</p>
        <h2>Văn Tuyến <span>&amp;</span> Thu Dịu</h2>
        <div className="invitation-divider">✦ ───────── ✦</div>
        <p className="invitation-greeting">Thân mời <strong>{guestName}</strong> đến chung vui trong ngày trọng đại của chúng mình.</p>
        <p className="invitation-save-date">19 <span>&amp;</span> 20</p>
        <p className="invitation-month">THÁNG 12 · 2026</p>
        <div className="invitation-events">
          <p><span>LỄ HỎI</span>16:00 · 19/12/2026</p>
          <p><span>LỄ THÀNH HÔN</span>10:30 · 20/12/2026</p>
        </div>
        <div className="invitation-wish">
          <label htmlFor="guest-wish">GỬI LỜI CHÚC ĐẾN CÔ DÂU &amp; CHÚ RỂ</label>
          <textarea id="guest-wish" value={wish} onChange={(event) => setWish(event.target.value)} placeholder="Viết lời chúc của bạn..." maxLength={1000} />
          <button onClick={sendWish} disabled={sending || wish.trim().length < 2}>{sending ? "ĐANG GỬI..." : "GỬI LỜI CHÚC"}</button>
          {sent && <small>Cảm ơn lời chúc của bạn ♥</small>}
        </div>
      </article>
    </section>
  );
}
