import { useEffect, useRef } from "react";
import { Alert, Box, Container, Group, Select, Text, Tooltip } from "@mantine/core";
import { IoInformationCircleOutline } from "react-icons/io5";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import GuideMenu from "../../guide/GuideMenu";
import { useGuide } from "../../guide/GuideContext";
import { TOUR_SEEN_KEY } from "../../guide/tour";
import { usePersona } from "../../context/Persona";

const linkStyle = ({ isActive }) => ({
  color: isActive ? "#c4d600" : "white",
  fontWeight: 600,
  textDecoration: "none",
  borderBottom: isActive ? "2px solid #c4d600" : "2px solid transparent",
});

const Shell = () => {
  const { persona, personas, setPersona } = usePersona();
  const { startTour } = useGuide();
  const location = useLocation();
  const autoStarted = useRef(false);

  // first visit: offer the tour once (never on deep links)
  useEffect(() => {
    if (autoStarted.current || localStorage.getItem(TOUR_SEEN_KEY) || location.pathname !== "/") return undefined;
    const t = setTimeout(() => {
      autoStarted.current = true;
      startTour();
    }, 900);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Box>
      <Box bg="dark" px={16} py={10}>
        <Group justify="space-between">
          <Group gap={24}>
            <div>
              <Text c="lime" size="lg" fw={800} lh={1.1}>IT Services</Text>
              <Text c="white" size="xs">Service Advisories</Text>
            </div>
            <NavLink to="/" end style={linkStyle} data-tour="nav-new">New advisory</NavLink>
            <NavLink to="/advisories" style={linkStyle} data-tour="nav-advisories">Advisories</NavLink>
            <NavLink to="/inbox" style={linkStyle} data-tour="nav-inbox">Inbox</NavLink>
          </Group>
          <Group gap="md" align="flex-end">
          <GuideMenu />
          <Select
            data-tour="persona"
            size="xs"
            w={240}
            label={
              <Group gap={4}>
                <Text c="white" size="xs">Demo persona</Text>
                <Tooltip multiline w={280} withArrow label="No real login in this demo. Act as the author, one of the reviewing teams, or read a mailing list. In the original deployment this was the organization's single sign-on.">
                  <span style={{ display: "inline-flex", color: "white" }}><IoInformationCircleOutline /></span>
                </Tooltip>
              </Group>
            }
            allowDeselect={false}
            value={persona.key}
            onChange={setPersona}
            data={personas.map((p) => ({ value: p.key, label: p.label }))}
          />
          </Group>
        </Group>
      </Box>
      <Alert color="yellow" radius={0} py={6} title={null}>
        <Text size="xs">
          Demo - sample data resets periodically. Do not upload real or confidential documents. Emails are simulated
          and shown in the Inbox page; nothing is sent externally.
        </Text>
      </Alert>
      <Container size="xl" py="md">
        <Outlet />
      </Container>
    </Box>
  );
};

export default Shell;
