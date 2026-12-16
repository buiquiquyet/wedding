import { useEffect, useState } from "react";

import GateCover from "./components/gate/GateCover";
import GateScene, { type GatePhase } from "./components/gate/GateScene";

import WeddingInvitation from "./components/invitation/WeddingInvitation";

type Screen = "cover" | "inside";

function getGuestName() {
  const lastSegment = window.location.pathname.split("/").filter(Boolean).pop();

  if (
    !lastSegment ||
    lastSegment === "index.html" ||
    lastSegment === "vantuyenthudiuwedding"
  ) {
    return "Bạn và người thương";
  }

  try {
    return decodeURIComponent(lastSegment).replaceAll("-", " ");
  } catch {
    return lastSegment.replaceAll("-", " ");
  }
}

export default function App() {
  const [guestName] = useState(getGuestName);

  // Màn hình hiện tại
  const [screen, setScreen] = useState<Screen>("cover");

  // Trạng thái cổng
  const [gatePhase, setGatePhase] = useState<GatePhase>("closed");

  // Đồng bộ class cho body
  useEffect(() => {
    document.body.classList.toggle("wedding-inside", screen === "inside");

    return () => {
      document.body.classList.remove("wedding-inside");
    };
  }, [screen]);

  // Bắt đầu mở cổng
  const beginJourney = () => {
    if (gatePhase !== "closed") return;

    setGatePhase("opening");
  };

  // Hoàn thành animation mở cổng
  const handleTransitionComplete = () => {
    setScreen("inside");
  };

  return (
    <main
      className={`wedding-app ${
        screen === "inside" ? "wedding-app--inside" : ""
      }`}
    >
      {screen === "cover" && (
        <>
          {/* Three.js: cổng, hai cánh cửa, mây và ánh sáng */}
          <GateScene
            opened={gatePhase === "opening"}
            onTransitionComplete={handleTransitionComplete}
          />

          {/* Nội dung trên cổng */}
          <GateCover
            guestName={guestName}
            isOpening={gatePhase === "opening"}
            onOpen={beginJourney}
          />
        </>
      )}

      {/* Nội dung thiệp cưới bên trong */}
      {screen === "inside" && <WeddingInvitation guestName={guestName} />}
    </main>
  );
}
