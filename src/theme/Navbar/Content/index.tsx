import React, { type ReactNode } from "react";
import { FaBars, FaGithub, FaFileAlt, FaNewspaper } from "react-icons/fa";
import {
    splitNavbarItems,
    useNavbarMobileSidebar,
} from "@docusaurus/theme-common/internal";

import styles from "./styles.module.css";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { translate } from "@docusaurus/Translate";
import LocaleSwitch from "@site/src/components/LocaleSwitch";
import NavbarColorModeToggle from "../ColorModeToggle";
import clsx from "clsx";

export default function NavbarContent(): ReactNode {
    const mobileSidebar = useNavbarMobileSidebar();
    const logoUrl = useBaseUrl("img/logo.svg");

    return (
        <div className={styles.navbar_content}>

            <div className={clsx(styles.items_container, styles.items_top)}>

                <Link
                    to="/"
                    aria-label={translate({ id: 'navbar.home', message: 'Home' })}
                    className={clsx(styles.nav_link, styles.nav_home)}
                    style={{ backgroundImage: `url(${logoUrl})` }}
                >
                </Link>

            </div>

            <div className={clsx(styles.items_container, styles.items_center)}>
        
                {!mobileSidebar.disabled && (
                    <button
                        type="button"
                        className={clsx(styles.nav_link, styles.nav_app, styles.nav_menu)}
                        aria-label={translate({ id: 'navbar.menu', message: 'Open navigation menu' })}
                        aria-expanded={mobileSidebar.shown}
                        onClick={mobileSidebar.toggle}
                    >
                        <FaBars size={30} />
                    </button>
                )}

                <Link to="/posts" className={clsx(styles.nav_link, styles.nav_app)}>
                    <FaFileAlt size={35} />
                </Link>

                <Link to="/blog" className={clsx(styles.nav_link, styles.nav_app)}>
                    <FaNewspaper size={35} />
                </Link>

            </div>

            <div className={clsx(styles.items_container, styles.items_bottom)}>
                <Link
                    to="https://github.com/lumi2021"
                    className={clsx(styles.nav_link, styles.nav_dock)}
                >
                    <FaGithub size={35} />
                </Link>
                <LocaleSwitch className={clsx(styles.nav_link, styles.nav_dock, styles.nav_lang)} />
                <NavbarColorModeToggle className={clsx(styles.nav_dock)} />
            </div>

        </div>
    );
}
