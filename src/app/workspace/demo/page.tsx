import type { Metadata } from "next";
import Workspace from "../Workspace";

export const metadata: Metadata = { title: "Demo workspace | PROOFLY" };

export default function DemoWorkspacePage() {
  return <Workspace initialDemo={true} />;
}
