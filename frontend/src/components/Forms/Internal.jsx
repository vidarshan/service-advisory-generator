/*
 * Internal communications form.
 */
import {
  ActionIcon,
  Box,
  Checkbox,
  Divider,
  Flex,
  Grid,
  Group,
  Paper,
  Popover,
  Text,
  TextInput,
} from "@mantine/core";
import TypeSelected from "../Indicators/TypeSelected";
import {
  IoCalendarNumberOutline,
  IoInformationCircleOutline,
} from "react-icons/io5";
import DetailsBox from "../CardComponents/DetailsBox";
import { DatePickerInput } from "@mantine/dates";

const Internal = ({ form, richTextKey, setRichTextKey }) => {
  return (
    <Paper p={20} shadow="sm" withBorder>
      <Flex align="center" justify="space-between">
        <Checkbox
          label={<Text fw={600}>Employee Communications</Text>}
          size="md"
          radius='xl'
          key={form.key("internal")}
          {...form.getInputProps("internal", {
            type: "checkbox",
          })}
        />
        <TypeSelected form={form} />
      </Flex>

      <Box>
        <Divider my={10} labelPosition="left" label="Check all that apply:" />
        <Grid>
          <Grid.Col span={{ xs: 6, sm: 6, md: 3, lg: 3, xl: 3 }}>
            <Checkbox
              mt={10}
              radius='xl'
              label="Email to All College Employees"
              key={form.key("emailToAllEmployees")}
              {...form.getInputProps("emailToAllEmployees", {
                type: "checkbox",
              })}
            />
          </Grid.Col>
          <Grid.Col span={{ xs: 6, sm: 7, md: 2, lg: 2, xl: 2 }}>
            <Checkbox
              mt={10}
              label="NC Connect"
              radius='xl'
              key={form.key("ncConnect")}
              {...form.getInputProps("ncConnect", {
                type: "checkbox",
              })}
              onChange={(event) => {
                const checked = event.currentTarget.checked;
                if (!checked) {
                  form.setFieldValue("story", false);
                  form.setFieldValue("advisory", false);
                }
                form.setFieldValue("ncConnect", checked);
              }}
            />
          </Grid.Col>
          <Grid.Col span={{ xs: 6, sm: 6, md: 3, lg: 3, xl: 3 }}>
            {form.values.ncConnect && (
              <>
                <Checkbox
                  mt="xs"
                  radius='xl'
                  label="Story (contact Communications Officer to create)"
                  key={form.key("story")}
                  {...form.getInputProps("story", {
                    type: "checkbox",
                  })}
                />
              </>
            )}
          </Grid.Col>
          <Grid.Col span={{ xs: 6, sm: 5, md: 4, lg: 4, xl: 4 }}>
            {form.values.ncConnect && (
              <>
                <Checkbox
                  mt="xs"
                  radius='xl'
                  label="Today's Advisory"
                  {...form.getInputProps("advisory", {
                    type: "checkbox",
                  })}
                />
                <Box>
                  {/* show this section only if advisory is marked as true */}
                  {form.values.advisory && (
                    <Box mt={10}>
                      <Flex direction="row" align="flex-start" wrap="wrap">
                        <DatePickerInput
                          value={form.values.dateRange[0]}
                          ml={10}
                          miw={170}
                          leftSection={<IoCalendarNumberOutline />}
                          label={
                            <Popover
                              width={300}
                              withArrow
                              shadow="xl"
                              position="bottom"
                              styles={{
                                border: "0px solid black",
                              }}
                            >
                              <Popover.Target>
                                <Flex align="center">
                                  Pick start date <Text c="red">*</Text>
                                  <ActionIcon
                                    ml={4}
                                    size={20}
                                    color="dark"
                                    variant="transparent"
                                  >
                                    <IoInformationCircleOutline />
                                  </ActionIcon>
                                </Flex>
                              </Popover.Target>
                              <Popover.Dropdown bg="#080838">
                                <Text fw={500} c="white" size="xs">
                                  Pick a start date in the first field and an
                                  end date in the second. For a single day, just
                                  pick the start date.
                                </Text>
                              </Popover.Dropdown>
                            </Popover>
                          }
                          minDate={new Date()}
                          maxDate={form.values.dateRange[1] ?? undefined}
                          size="xs"
                          placeholder="MM, DD, YYYY"
                          onChange={(val) => {
                            form.setFieldValue("dateRange", [
                              val,
                              form.values.dateRange[1],
                            ]);
                          }}
                          error={form.errors.dateRange}
                          clearable
                        />
                        <Box ml={10} mt={1}>
                          <DatePickerInput
                            value={form.values.dateRange[1]}
                            miw={170}
                            leftSection={<IoCalendarNumberOutline />}
                            label="Pick end date"
                            minDate={form.values.dateRange[0] ?? new Date()}
                            clearable
                            size="xs"
                            placeholder="MM, DD, YYYY"
                            onChange={(val) => {
                              form.setFieldValue("dateRange", [
                                form.values.dateRange[0],
                                val,
                              ]);
                            }}
                          />
                          {form.errors.dateRange && (
                            <Text c="transparent" size="xs">
                              _
                            </Text>
                          )}
                        </Box>
                      </Flex>
                    </Box>
                  )}
                </Box>
              </>
            )}
          </Grid.Col>
        </Grid>
        <Group align="flex-start" justify="space-between" grow>
          {/* show this section only if dcconnect is marked as true */}
        </Group>
      </Box>
      {/* internal form, passing in form as props to get access to form structure, validations, etc.. */}
      <Box>
        <Divider mt={20} mb={10} labelPosition="left" />
        <Box>
          <Box id="internal-title-container">
            <TextInput
              placeholder="Type your title here"
              style={{}}
              label="Title / Subject"
              mb={8}
              leftSection={<Box>Service Alert - </Box>}
              key={form.key("internalTitle")}
              size="md"
              {...form.getInputProps("internalTitle")}
              withAsterisk
            ></TextInput>
          </Box>

          <DetailsBox
            type={form.getValues().serviceType}
            form={form}
            richTextKey={richTextKey}
            setKey={setRichTextKey}
          />
        </Box>
      </Box>
    </Paper>
  );
};

export default Internal;
