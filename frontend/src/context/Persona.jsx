import { createContext, useContext, useState } from "react";

// Demo mode: no real login. The persona switcher stands in for the organization's single sign-on.
export const TEAM_PERSONAS = [
  { key: "service_desk", label: "IT Service Desk", email: "servicedesk@college.example", team: "service_desk" },
  { key: "infosec", label: "Information Security", email: "infosec@college.example", team: "infosec" },
  { key: "comms", label: "Communications", email: "comms@college.example", team: "comms" },
];
export const MAILBOX_PERSONAS = [
  { key: "employees", label: "All employees (mailing list)", email: "all-employees@college.example" },
  { key: "students", label: "All students (mailing list)", email: "all-students@college.example" },
];
export const DEFAULT_AUTHOR_EMAIL = "alex.morgan@college.example";

const PersonaContext = createContext(null);

export function PersonaProvider({ children }) {
  const [personaKey, setPersonaKey] = useState(() => localStorage.getItem("persona") || "author");
  const [authorEmail, setAuthorEmailState] = useState(
    () => localStorage.getItem("authorEmail") || DEFAULT_AUTHOR_EMAIL
  );

  const personas = [
    { key: "author", label: "Author", email: authorEmail },
    ...TEAM_PERSONAS,
    ...MAILBOX_PERSONAS,
  ];
  const persona = personas.find((p) => p.key === personaKey) || personas[0];

  const setPersona = (key) => {
    localStorage.setItem("persona", key);
    setPersonaKey(key);
  };
  const setAuthorEmail = (email) => {
    localStorage.setItem("authorEmail", email);
    setAuthorEmailState(email);
  };

  return (
    <PersonaContext.Provider value={{ persona, personas, setPersona, authorEmail, setAuthorEmail }}>
      {children}
    </PersonaContext.Provider>
  );
}

export const usePersona = () => useContext(PersonaContext);
