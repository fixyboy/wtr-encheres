import { ConnectionStatus } from "@/components/connection-status";
export default function StatusPage() {
  return (
    <main className="page-container">
      <h1 className="page-title mb-6">État des connexions</h1>
      <ConnectionStatus />
    </main>
  );
}
