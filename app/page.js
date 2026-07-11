"use client";

import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/time";

export default function Home() {
  const [time, setTime] = useState("불러오는 중...");

  useEffect(() => {
    async function fetchTime() {
      try {
        const res = await fetch(API_URL, { cache: "no-store" });
        const data = await res.json();
        setTime(data.time);
      } catch (e) {
        setTime("백엔드 연결 실패");
      }
    }

    fetchTime();
    const id = setInterval(fetchTime, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
      }}
    >
      <h1 style={{ fontSize: "3rem", margin: 0 }}>Hello Sstone</h1>
      <p style={{ fontSize: "1.5rem", color: "#555", margin: 0 }}>
        현재 시간: {time}
      </p>
    </main>
  );
}
