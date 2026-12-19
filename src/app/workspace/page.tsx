import { Suspense } from "react";
import Workspace from "./Workspace";

async function WorkspaceContent({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  return <Workspace key={params.demo === "1" ? "demo" : "blank"} initialDemo={params.demo === "1"} />;
}

export default function WorkspacePage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<main className="p-8">Loading workspace...</main>}>
      <WorkspaceContent searchParams={props.searchParams} />
    </Suspense>
  );
}
