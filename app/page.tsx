"use client";

import dynamic from "next/dynamic";

// The workspace is read from this browser, so there is nothing to render on the server.
const Explorer = dynamic(() => import("@/components/Explorer").then((module) => module.Explorer), {
  ssr: false,
  loading: () => <p className="p-8 text-white">Opening your workspace…</p>,
});

export default function Home() {
  return <Explorer />;
}
