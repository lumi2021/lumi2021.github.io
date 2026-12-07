import type { ReactNode } from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useAlternatePageUtils } from '@docusaurus/theme-common/internal';
import { translate } from '@docusaurus/Translate';

interface Props {
    className?: string;
}

/** Link to the same page in the next locale (en -> pt -> en). Works with 2+ locales. */
export default function LocaleSwitch({ className }: Props): ReactNode {
    const {
        i18n: { currentLocale, locales, localeConfigs },
    } = useDocusaurusContext();
    const { createUrl } = useAlternatePageUtils();

    const next = locales[(locales.indexOf(currentLocale) + 1) % locales.length]!;
    const label = localeConfigs[next]?.label ?? next;

    return (
        <a
            className={className}
            href={createUrl({ locale: next, fullyQualified: false })}
            hrefLang={localeConfigs[next]?.htmlLang}
            title={label}
            aria-label={translate(
                { id: 'locale.switch', message: 'Switch language to {language}' },
                { language: label },
            )}
        >
            {next.toUpperCase()}
        </a>
    );
}
