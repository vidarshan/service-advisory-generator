import { Button, Menu } from "@mantine/core";
import { IoCompassOutline } from "react-icons/io5";
import { useGuide } from "./GuideContext";

const GuideMenu = () => {
  const { demoEnabled, startTour, runScenario, resetDemo, scenarioRunning } = useGuide();
  return (
    <Menu position="bottom-end" withArrow shadow="md" width={270}>
      <Menu.Target>
        <Button data-tour="guide" size="xs" variant="filled" color="lime" c="dark" leftSection={<IoCompassOutline />}>
          Guide
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Learn how it works</Menu.Label>
        <Menu.Item onClick={startTour}>Take the tour</Menu.Item>
        {demoEnabled && (
          <>
            <Menu.Item onClick={runScenario} disabled={scenarioRunning}>Run the whole scenario for me</Menu.Item>
            <Menu.Divider />
            <Menu.Label>Demo data</Menu.Label>
            <Menu.Item color="red" onClick={resetDemo}>Reset demo data</Menu.Item>
          </>
        )}
      </Menu.Dropdown>
    </Menu>
  );
};

export default GuideMenu;
