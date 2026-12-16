import moment from "moment";

export const formatTime = (startTime, endTime) => {
  if (!startTime && !endTime) return "";

  let formattedStart = startTime
    ? moment(startTime, "HH:mm").format("h:mm A")
    : null;
  let formattedEnd = endTime ? moment(endTime, "HH:mm").format("h:mm A") : null;

  if (!startTime && endTime) {
    return ", from " + formattedEnd;
  }

  return ", from " + formattedStart + (formattedEnd ? " to " + formattedEnd : "");
};
