import type { ReactNode } from 'react';
import Layout from '@theme/Layout';
import { translate } from '@docusaurus/Translate';
import Desktop from '@site/src/components/Desktop';

export default function Home(): ReactNode {
    return (
        <Layout
            title={translate({ id: 'home.title', message: 'Home' })}
            description={translate({
                id: 'home.description',
                message: 'A desktop-style portfolio: projects, posts and blog.',
            })}
        >
            <Desktop />
        </Layout>
    );
}
