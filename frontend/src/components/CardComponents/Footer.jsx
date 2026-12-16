/*
 * Footer component
 */
import { Box, Flex, Image } from "@mantine/core";
import orgLogo from "../../assets/college-logo.svg";

const Footer = () => {
  return (
    <Box mt={6}>
      <Box p={8} bg="lime">
        <Flex justify="flex-end" align="center">
          <Image fit="contain" w="auto" h={50} src={orgLogo} />
        </Flex>
      </Box>
    </Box>
  );
};

export default Footer;
