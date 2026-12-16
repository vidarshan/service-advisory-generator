/*
 *  main file of the application
 */
import {
  Box,
  Card,
  Container,
  Flex,
  List,
  Text,
} from "@mantine/core";

import api from "../api";
import version from "../assets/version";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePersona } from "../context/Persona";
import SubmitModal from "../components/Workflow/SubmitModal";
import { useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";

import { formatTime } from "../utilities/formatTime";
import { formatDate } from "../utilities/formatDate";
import { generateFileName } from "../utilities/generateFileName";

import External from "../components/Forms/External";
import FailedAlert from "../components/Alerts/FailedAlert";
import TemplatePicker from "../components/Templates/TemplatePicker";
import Version from "../components/Version";
import ErrorPopup from "../components/Alerts/ErrorPopup";
import ResetPopup from "../components/Alerts/ResetPopup";
import Actions from "../components/Actions/Actions";
import Internal from "../components/Forms/Internal";

function Generator() {
  const currentVersion = version;
  const [loading, setLoading] = useState(false);
  const [opened, { open, close }] = useDisclosure(false);
  const [infoOpened, { open: openInfo, close: closeInfo }] =
    useDisclosure(false);
  const [documentError, setDocumentError] = useState(false);
  const [richTextKey, setRichTextKey] = useState(0);
  const [selection, setSelection] = useState("Select");
  const [value, setValue] = useState("internal");
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const { authorEmail, setAuthorEmail } = usePersona();
  const navigate = useNavigate();

  const form = useForm({
    mode: "controlled",
    //defining form fields, sorted in the template's order
    initialValues: {
      reviewPeriod: "next day",
      skipApproval: false,
      internal: true,
      emailToAllEmployees: true,
      ncConnect: false,
      story: false,
      advisory: false,
      dateRange: [null, null],
      synchronizeDays: true,
      serviceType: "Alert",
      preTitle: "Service Alert - ",
      internalTitle: "",
      serviceImpacted: "",
      clientsImpacted: [],
      copyToExternalDescription: false,
      internalDescription: "",
      startDate: null,
      endDate: null,
      startTime: null,
      endTime: null,
      external: false,
      supportWebsite: false,
      directCommunicationStudents: false,
      email: false,
      socialMedia: false,
      externalTitle: "",
      externalDescription: "",
      includeDate: true,
      includeServiceImpacted: true,
      includeClientsImpacted: true,
      includeInternalDescription: true,
      includeOptionalDescription: false,
      optionalDescription: "",
    },
    //validate these fields on blur
    validateInputOnBlur: ["startTime", "endTime"],
    //defining form validation conditions
    validate: {
      internal: (value) =>
        value &&
        !form.getValues().emailToAllEmployees &&
        !form.getValues().ncConnect
          ? "Select options under Employee Communicaton"
          : null,
      external: (value) =>
        value &&
        !form.getValues().supportWebsite &&
        !form.getValues().directCommunicationStudents &&
        !form.getValues().email &&
        !form.getValues().socialMedia
          ? "Select options under Student Communication"
          : null,
      ncConnect: (value) =>
        value && !form.getValues().story && !form.getValues().advisory
          ? "Select an option beside NC Connect"
          : null,
      externalTitle: (value) =>
        form.getValues().external && value === ""
          ? "Student title cannot be empty"
          : null,
      externalDescription: (value) =>
        form.getValues().external &&
        (value === "<p></p>" || value == "<p><br></p>" || value === "")
          ? "Student description cannot be empty"
          : null,
      internalTitle: (value) =>
        form.getValues().internal && value === ""
          ? "Employee title cannot be empty"
          : null,
      internalDescription: (value) =>
        form.getValues().internal &&
        form.getValues().includeInternalDescription &&
        value === ""
          ? "Employee description cannot be empty"
          : null,
      dateRange: () =>
        (form.getValues().dateRange[0] === null &&
          form.getValues().dateRange[1]) ||
        (form.getValues().advisory && form.getValues().dateRange[0] === null)
          ? "Start date for Today's Advisory is required"
          : null,
      startDate: () =>
        form.getValues().internal &&
        form.getValues().startDate === null &&
        !form.getValues().includeOptionalDescription &&
        (form.getValues().includeDate || form.getValues().endDate)
          ? "Start date is required"
          : null,
    },
  });

  const getErrorInfo = () => {
    if (Object.keys(form.errors)?.length === 0) {
      return <Text>No errors found.</Text>;
    } else {
      return Object.keys(form.errors).map((key) => {
        return (
          <List.Item key={key}>
            <Text size="sm">{form.errors[key]}</Text>
          </List.Item>
        );
      });
    }
  };

  /*
   * validates the form and asks the backend to generate the Word document.
   * returns { blob, filename } or null when the form has errors
   */
  async function buildDocument() {
    const formValues = form.values;

    if (formValues.dateRange[0] && formValues.dateRange[1] === null) {
      formValues.dateRange[1] = formValues.dateRange[0];
    }
    if (formValues.startDate && formValues.endDate === null) {
      formValues.endDate = formValues.startDate;
    }
    const validation = form.validate();
    if (validation.hasErrors) {
      openInfo();
      return null;
    }
    const filename = generateFileName(formValues);
    const response = await api.post(
      `/generate-docx`,
      {
        skipApproval: formValues.skipApproval,
        internal: formValues.internal,
        external: formValues.external,
        emailToAllEmployees: formValues.emailToAllEmployees,
        ncConnect: formValues.ncConnect,
        story: formValues.story,
        advisory: formValues.advisory,
        dateRange: formatDate(formValues.dateRange),
        serviceType: formValues.serviceType,
        internalTitle: form.values.preTitle + formValues.internalTitle,
        serviceImpacted: formValues.includeServiceImpacted
          ? formValues.serviceImpacted
          : "",
        clientsImpacted: formValues.includeClientsImpacted
          ? formValues.clientsImpacted.join(", ")
          : "",
        internalDescription: formValues.includeInternalDescription
          ? formValues.internalDescription
          : "",
        startEndDateTime: formValues.includeDate
          ? form.values.includeOptionalDescription
            ? formValues.optionalDescription
            : formatDate([formValues.startDate, formValues.endDate]) +
              formatTime(formValues.startTime, formValues.endTime)
          : "",
        includeDate: formValues.includeDate,
        includeClientsImpacted: formValues.includeClientsImpacted,
        includeServiceImpacted: formValues.includeServiceImpacted,
        includeInternalDescription: formValues.includeInternalDescription,
        supportWebsite: formValues.supportWebsite,
        directCommunicationStudents: formValues.directCommunicationStudents,
        email: formValues.email,
        socialMedia: formValues.socialMedia,
        externalDescription: formValues.externalDescription,
        externalTitle: formValues.externalTitle,
        filename,
      },
      { responseType: "blob" }
    );
    return { blob: response.data, filename: `${filename}.docx` };
  }

  /* download the generated document */
  async function downloadWordDocument() {
    try {
      setLoading(true);
      const doc = await buildDocument();
      if (!doc) return;
      const url = window.URL.createObjectURL(doc.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  /* upload the generated document to the review workflow */
  async function submitForReview(authorEmail) {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const doc = await buildDocument();
      if (!doc) {
        setSubmitOpen(false);
        return;
      }
      const body = new FormData();
      body.append("author_email", authorEmail);
      body.append("file", doc.blob, doc.filename);
      const { data } = await api.post("/advisories", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAuthorEmail(authorEmail);
      setSubmitOpen(false);
      navigate(`/advisories/${data.id}`);
    } catch (error) {
      setSubmitError(error?.response?.data?.detail || "Could not submit the advisory.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <ErrorPopup
        infoOpened={infoOpened}
        closeInfo={closeInfo}
        getErrorInfo={getErrorInfo}
      />
      <ResetPopup
        opened={opened}
        close={close}
        setDocumentError={setDocumentError}
        form={form}
        setSelection={setSelection}
        setRichTextKey={setRichTextKey}
      />
      <SubmitModal
        opened={submitOpen}
        onClose={() => setSubmitOpen(false)}
        initialEmail={authorEmail}
        loading={submitting}
        error={submitError}
        onSubmit={submitForReview}
        filename={generateFileName(form.values)}
      />
      <Box className="main-container">
        <a id="docx-download-link"></a>

        <Flex justify="center">
          <Container style={{ flex: 1 }} size="xl" h="100%" m={0} p={0}>
            <Card>
              {/* show a message if there is any error */}
              {documentError && <FailedAlert />}
              <TemplatePicker
                form={form}
                value={value}
                setRichTextKey={setRichTextKey}
                richTextKey={richTextKey}
                selection={selection}
                setSelection={setSelection}
                setValue={setValue}
              />
              <Box>
                {/* form for external and internal forms */}
                <form onSubmit={(e) => e.preventDefault()}>
                  {value === "internal" && (
                    <Internal
                      form={form}
                      richTextKey={richTextKey}
                      setRichTextKey={setRichTextKey}
                    />
                  )}
                  {value === "external" && (
                    <External form={form} richTextKey={richTextKey} />
                  )}
                  <Actions
                    loading={loading}
                    form={form}
                    open={open}
                    downloadWordDocument={downloadWordDocument}
                    onSubmitForReview={() => { setSubmitError(null); setSubmitOpen(true); }}
                  />
                </form>
              </Box>
              <Version currentVersion={currentVersion} />
            </Card>
          </Container>
        </Flex>
      </Box>
    </>
  );
}

export default Generator;
