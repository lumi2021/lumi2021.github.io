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
import PageShell from "@site/src/components/Desktop/PageShell";
import "./styles.module.css";

export default function Layout(props: Props): ReactNode {
    const { children, wrapperClassName, title, description } = props;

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
