"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface MenuQuestion {
  slug: string;
  title: string;
}

type Lists = { lld: MenuQuestion[]; hld: MenuQuestion[] };

const MenuQuestionsContext = createContext<Lists>({ lld: [], hld: [] });

export const useMenuQuestions = () => useContext(MenuQuestionsContext);

/** The root layout passes in titles only, so the answers aren't sent to every page. */
export default function MenuQuestionsProvider({ lists, children }: { lists: Lists; children: ReactNode }) {
  return <MenuQuestionsContext.Provider value={lists}>{children}</MenuQuestionsContext.Provider>;
}
