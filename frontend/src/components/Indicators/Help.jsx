import { ActionIcon, Affix, Tooltip } from "@mantine/core";
import { MdHelp } from "react-icons/md";

const Help = () => {
  return (
    <Affix position={{ top: 20, right: 20 }}>
      <Tooltip label="Help" position="bottom" withArrow>
        <ActionIcon
          component="a"
          href="https://support.college.example/help/service-advisories"
          variant="filled"
          target="_blank"
          color="dark"
          radius="xl"
          size="lg"
        >
          <MdHelp size={20} />
        </ActionIcon>
      </Tooltip>
    </Affix>
  );
};

export default Help;
