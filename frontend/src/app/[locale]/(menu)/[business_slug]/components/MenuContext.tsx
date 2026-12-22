"use client";

import { createContext, useContext } from "react";

interface MenuContextType {
    container: HTMLElement | null;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

interface MenuProviderProps {
    children: React.ReactNode;
    container: HTMLElement | null;
}

//This component is used to contain drawer inside the menu wrapper instead of viewport
export function MenuProvider({
    children,
    container,
}: MenuProviderProps) {
    return (
        <MenuContext.Provider value={{ container }}>
            {children}
        </MenuContext.Provider>
    );
}

export function useMenuContainer() {
    return useContext(MenuContext)?.container ?? null;
}