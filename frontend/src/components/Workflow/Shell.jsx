import { Alert, Box, Container, Group, Select, Text } from "@mantine/core";
import { NavLink, Outlet } from "react-router-dom";
import { usePersona } from "../../context/Persona";

const linkStyle = ({ isActive }) => ({
  color: isActive ? "#c4d600" : "white",
  fontWeight: 600,
  textDecoration: "none",
  borderBottom: isActive ? "2px solid #c4d600" : "2px solid transparent",
});

const Shell = () => {
  const { persona, personas, setPersona } = usePersona();
  return (
    <Box>
      <Box bg="dark" px={16} py={10}>
        <Group justify="space-between">
          <Group gap={24}>
            <div>
              <Text c="lime" size="lg" fw={800} lh={1.1}>IT Services</Text>
              <Text c="white" size="xs">Service Advisories</Text>
            </div>
            <NavLink to="/" end style={linkStyle}>New advisory</NavLink>
            <NavLink to="/advisories" style={linkStyle}>Advisories</NavLink>
            <NavLink to="/inbox" style={linkStyle}>Inbox</NavLink>
          </Group>
          <Select
            size="xs"
            w={240}
            label={<Text c="white" size="xs">Demo persona</Text>}
            allowDeselect={false}
            value={persona.key}
            onChange={setPersona}
            data={personas.map((p) => ({ value: p.key, label: p.label }))}
          />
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
