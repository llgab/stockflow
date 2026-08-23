import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react"

import { translations } from "./translations"

type Language = "en" | "pt"

type Translation =
  | typeof translations.en
  | typeof translations.pt

interface LanguageContextType {
  language: Language
  setLanguage: (
    language: Language,
  ) => void
  t: Translation
}

const LanguageContext =
  createContext<
    LanguageContextType | undefined
  >(undefined)

interface LanguageProviderProps {
  children: ReactNode
}

export function LanguageProvider({
  children,
}: LanguageProviderProps) {
  const [
    language,
    setLanguage,
  ] = useState<Language>(() => {
    const savedLanguage =
      localStorage.getItem(
        "stockflow-language",
      )

    if (
      savedLanguage === "pt" ||
      savedLanguage === "en"
    ) {
      return savedLanguage
    }

    return "en"
  })

  const t: Translation =
    language === "pt"
      ? translations.pt
      : translations.en

  function changeLanguage(
    newLanguage: Language,
  ) {
    setLanguage(newLanguage)

    localStorage.setItem(
      "stockflow-language",
      newLanguage,
    )
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: changeLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context =
    useContext(LanguageContext)

  if (!context) {
    throw new Error(
      "useLanguage must be used within a LanguageProvider",
    )
  }

  return context
}