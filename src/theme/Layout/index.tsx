import React, { type ReactNode } from "react";
import clsx from "clsx";
import ErrorBoundary from "@docusaurus/ErrorBoundary";
import {
    PageMetadata,
    SkipToContentFallbackId,
    ThemeClassNames,
} from "@docusaurus/theme-common";
import SkipToContent from "@theme/SkipToContent";
import LayoutProvider from "@theme/Layout/Provider";
import ErrorPageContent from "@theme/ErrorPageContent";
import type { Props } from "@theme/Layout";
import { useLocation } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";
import PageShell from "@site/src/components/Desktop/PageShell";
import styles from "./styles.module.css";

export default function Layout(props: Props): ReactNode {
    const { children, wrapperClassName, title, description } = props;

    // The home is the fullscreen desktop itself; every other page is shown inside a window (PageShell).
    const { pathname } = useLocation();
    const homePath = useBaseUrl("/");
    const isHome = pathname.replace(/\/+$/, "") === homePath.replace(/\/+$/, "");

    if (isHome) {
        return (
            <LayoutProvider>
                <PageMetadata title={title} description={description} />
                <SkipToContent />
                <div id={SkipToContentFallbackId} className={styles.fullscreen}>
                    <ErrorBoundary
                        fallback={(params) => <ErrorPageContent {...params} />}
                    >
                        {children}
                    </ErrorBoundary>
                </div>
            </LayoutProvider>
        );
    }

    return (
        <LayoutProvider>
            <PageMetadata title={title} description={description} />
            <SkipToContent />

            <PageShell
                title={title}
                bodyId={SkipToContentFallbackId}
                bodyClassName={clsx(
                    ThemeClassNames.layout.main.container,
                    ThemeClassNames.wrapper.main,
                    wrapperClassName,
                )}
            >
                <ErrorBoundary fallback={(params) => <ErrorPageContent {...params} />}>
                    {children}
                </ErrorBoundary>
            </PageShell>
        </LayoutProvider>
    );
}
