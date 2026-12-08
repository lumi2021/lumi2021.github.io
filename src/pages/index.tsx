import type { ReactNode } from 'react';
import Layout from '@theme/Layout';
import { translate } from '@docusaurus/Translate';
import Home from '@site/src/components/Home';

export default function HomePage(): ReactNode {
    return (
        <Layout
            title={translate({ id: 'home.title', message: 'Home' })}
            description={translate({
                id: 'home.description',
                message: 'Personal portfolio: projects, posts and blog.',
            })}
        >
            <Home />
        </Layout>
    );
}
