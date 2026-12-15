import type { ReactNode } from "react";
import { WorkspaceShell } from "../../(dashboard)/app/_components/workspace-shell";
import styles from "../../(dashboard)/workspace.module.css";

export default function DemoLayout({ children }: { children: ReactNode }) {
  return <div className={styles.workspace}>
    <WorkspaceShell currentPath="/app" demo>{children}</WorkspaceShell>
  </div>;
}
