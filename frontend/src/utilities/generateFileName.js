const toCamelCase = (value) => {
  try {
    let newString = value
      .toLowerCase()
      .split(/[\s_-]+/)
      .map((s, index) =>
        index === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1)
      )
      .join("");

    return newString;
  } catch (e) {
    console.error(e);
  }
};
// removes redundant "Service Alert/Advisory" from the title
const trimTitle = (serviceType, title) => {
  if (serviceType === "Alert") {
    return title.replace("Service Alert", "")
  }
  else {
     return title.replace("Service Advisory", "")
  }
}

export const generateFileName = (values) => {
  let filename = `S`;
  try {
    if (values.serviceType === "Advisory") {
      filename = filename + `Advisory_`;
    } else {
      filename = filename + `Alert_`;
    }

    if (values.external) {
      filename = filename + `1`;
    }
    else {
      filename = filename + `0`;
    }

    if (values.skipApproval) {
      filename = filename + `1`;
    }
    else {
      filename = filename + `0`;
    }

    if (values.reviewPeriod == "next day") {
      filename = filename + `0_`;
    }
    else if (values.reviewPeriod == "same day") {
      filename = filename + `1_`;
    }
    

    if (values.external && !values.internal) {
      filename = filename + toCamelCase(values?.externalTitle);
    }
    else {
      filename = filename + toCamelCase(trimTitle(values.serviceType, values?.internalTitle));
    }

    if (filename.length > 60) {
      filename = filename.slice(0, 60)
    }

  } catch (e) {
    console.error(e);
    filename = "";
  }
  return filename;
};
