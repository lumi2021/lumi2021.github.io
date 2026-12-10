import React, { type ReactNode } from "react";
import clsx from "clsx";
import Layout from "@theme/Layout";
import BlogSidebar from "@theme/BlogSidebar";
import type { Props } from "@theme/BlogLayout";

/** Same as the stock layout, but the list/post row is centered when there is no right-hand TOC. */
export default function BlogLayout(props: Props): ReactNode {
    const { sidebar, toc, children, ...layoutProps } = props;
    const hasSidebar = sidebar && sidebar.items.length > 0;
    return (
        <Layout {...layoutProps}>
            <div className="container margin-vert--lg">
                <div className="row" style={toc ? undefined : { justifyContent: "center" }}>
                    <BlogSidebar sidebar={sidebar} />
                    <main className={clsx("col", { "col--7": hasSidebar, "col--9": !hasSidebar })}>
                        {children}
                    </main>
                    {toc && <div className="col col--2">{toc}</div>}
                </div>
            </div>
        </Layout>
    );
}
