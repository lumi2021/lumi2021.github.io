import React, { type ReactNode, useState } from "react";
import { useDocsSidebar } from "@docusaurus/plugin-content-docs/client";
import DocRootLayoutSidebar from "@theme/DocRoot/Layout/Sidebar";
import DocRootLayoutMain from "@theme/DocRoot/Layout/Main";
import type { Props } from "@theme/DocRoot/Layout";
import { Toolbar } from "@site/src/components/Explorer/Toolbar";
import { StatusBar } from "@site/src/components/Explorer/StatusBar";
import explorer from "@site/src/components/Explorer/styles.module.css";

import styles from "./styles.module.css";

/** The docs are shown like an explorer window: toolbar, navigation pane + content, status bar. */
export default function DocRootLayout({ children }: Props): ReactNode {
    const sidebar = useDocsSidebar();
    const [hiddenSidebarContainer, setHiddenSidebarContainer] = useState(false);

    return (
        <div className={explorer.explorer}>
            <Toolbar />
            <div className={styles.docsWrapper}>
                <div className={styles.docRoot}>
                    {sidebar && (
                        <DocRootLayoutSidebar
                            sidebar={sidebar.items}
                            hiddenSidebarContainer={hiddenSidebarContainer}
                            setHiddenSidebarContainer={setHiddenSidebarContainer}
                        />
                    )}
                    <DocRootLayoutMain hiddenSidebarContainer={hiddenSidebarContainer}>
                        {children}
                    </DocRootLayoutMain>
                </div>
            </div>
            <StatusBar />
        </div>
    );
}
