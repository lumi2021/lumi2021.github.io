import type { ReactNode } from "react";

// There is no dock anymore: navigation lives in the taskbar and start menu (see
// src/components/Desktop). The Navbar theme component is kept only because Docusaurus
// renders the docs drawer (mobile sidebar) and its backdrop inside it.
export default function NavbarContent(): ReactNode {
    return null;
}
