/*
 * External communications form.
 */
import {
  Alert,
  Box,
  TextInput,
  Paper,
  Flex,
  Checkbox,
  Divider,
  Group,
  Text,
} from "@mantine/core";
import RichText from "../Inputs/RichText";
import { IoInformationCircleOutline } from "react-icons/io5";
import TypeSelected from "../Indicators/TypeSelected";

const External = ({ form, richTextKey }) => {
  return (
    <Paper p={20} shadow="md" withBorder>
      <Flex align="center" justify="space-between">
        <Checkbox
          label={<Text fw={600}>Student Communications</Text>}
          size="md"
          radius='xl'
          {...form.getInputProps("external", {
            type: "checkbox",
          })}
        />
        <TypeSelected form={form} />
      </Flex>

      <Box>
        <Divider my={10} labelPosition="left" label="Check all that apply:" />
        <Group mb={20} align="flex-start" justify="space-between" grow>
          <Checkbox
            mt={10}
            radius='xl'
            label="Support Website"
            key={form.key("supportWebsite")}
            {...form.getInputProps("supportWebsite", {
              type: "checkbox",
            })}
          />
          <Checkbox
            mt={10}
            radius='xl'
            label="Newsletter"
            key={form.key("directCommunicationStudents")}
            {...form.getInputProps("directCommunicationStudents", {
              type: "checkbox",
            })}
          />
          <Checkbox
            mt={10}
            radius='xl'
            label="Email"
            key={form.key("email")}
            {...form.getInputProps("email", {
              type: "checkbox",
            })}
          />
          <Checkbox
            mt={10}
            radius='xl'
            label="Social Media"
            key={form.key("socialMedia")}
            {...form.getInputProps("socialMedia", {
              type: "checkbox",
            })}
          />
        </Group>
      </Box>
      {/* external form, passing in form as props to get access to form structure, validations, etc.. */}
      <Box>
        <Divider my={10} labelPosition="left" />
        <Box>
          <Alert
            my={10}
            variant="light"
            color="dark"
            title="Note"
            icon={<IoInformationCircleOutline />}
          >
            Please include a description in addition to the title if requesting
            the SA to be posted on DC website
          </Alert>
          <TextInput
            label="Title/Subject"
            placeholder="Important: Please provide a title and/or subject line for this alert."
            size="md"
            mb={10}
            key={form.key("externalTitle")}
            {...form.getInputProps("externalTitle")}
            withAsterisk
          />
          <RichText
            form={form}
            key={richTextKey}
            syncWith="internalDescription"
            fieldName="externalDescription"
            placeholder="Enter the description - should be very generic as to not provide too much information for cyber criminals"
            editable={true}
          />
        </Box>
      </Box>
    </Paper>
  );
};

export default External;
