/*
 *  main file of the application: theme + routes
 */
import "./App.css";
import { createTheme, MantineProvider } from "@mantine/core";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { PersonaProvider } from "./context/Persona";
import Shell from "./components/Workflow/Shell";
import Generator from "./pages/Generator";
import Advisories from "./pages/Advisories";
import AdvisoryDetail from "./pages/AdvisoryDetail";
import Inbox from "./pages/Inbox";
import { GuideProvider } from "./guide/GuideContext";

const theme = createTheme({
  colors: {
    lime: [
      "#f7fbe0", // 0 - lightest
      "#edf6b8", // 1
      "#e1f08a", // 2
      "#d5ea5b", // 3
      "#cbe433", // 4
      "#c4d600", // 5 - base
      "#93aa24", // 6
      "#9aa900", // 7
      "#869300", // 8
      "#717c00", // 9 - darkest
    ],
  },
  primaryColor: "lime",
  defaultColorScheme: "light",
  defaultRadius: "md",
  radius: {
    xs: 0,
  },
});

function App() {
  return (
    <MantineProvider defaultColorScheme="light" theme={theme}>
      <PersonaProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <GuideProvider>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Generator />} />
              <Route path="advisories" element={<Advisories />} />
              <Route path="advisories/:id" element={<AdvisoryDetail />} />
              <Route path="inbox" element={<Inbox />} />
            </Route>
          </Routes>
          </GuideProvider>
        </BrowserRouter>
      </PersonaProvider>
    </MantineProvider>
  );
}

export default App;
