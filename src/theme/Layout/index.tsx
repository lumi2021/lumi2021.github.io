import React, { type ReactNode } from "react";
import clsx from "clsx";
import ErrorBoundary from "@docusaurus/ErrorBoundary";
import {
    PageMetadata,
    SkipToContentFallbackId,
    ThemeClassNames,
} from "@docusaurus/theme-common";
import SkipToContent from "@theme/SkipToContent";
import AnnouncementBar from "@theme/AnnouncementBar";
import Navbar from "@theme/Navbar";
import Footer from "@theme/Footer";
import LayoutProvider from "@theme/Layout/Provider";
import ErrorPageContent from "@theme/ErrorPageContent";
import type { Props } from "@theme/Layout";
import { useLocation } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";

export default function Layout(props: Props): ReactNode {
    const { children, wrapperClassName, title, description } = props;

    // A home é um "desktop" em tela cheia: sem a dock lateral nem margens.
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
            <AnnouncementBar />

            <div className={clsx(styles.rootWrapper)}>
                <Navbar />

                <div
                    id={SkipToContentFallbackId}
                    className={clsx(
                        ThemeClassNames.layout.main.container,
                        ThemeClassNames.wrapper.main,
                        wrapperClassName,
                        styles.contentWrapper,
                    )}
                >
                    {/* Content of the page goes here */}

                    <ErrorBoundary
                        fallback={(params) => <ErrorPageContent {...params} />}
                    >
                        {children}
                    </ErrorBoundary>

                    {/* <Footer /> */}
                </div>
            </div>

        </LayoutProvider>
    );
}
