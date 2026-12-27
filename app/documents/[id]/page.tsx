import { EditorWorkspace } from "@/components/editor/EditorWorkspace";

export default async function DocumentEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditorWorkspace documentId={id} />;
}
