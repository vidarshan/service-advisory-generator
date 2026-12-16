import moment from "moment";

/*
 * Handle date to return a properly formatted date string.
 * If its a single date, give out ex: Friday, 31st of December 2022,
 * If its a multiple date range, give out ex: Friday, 31st of December 2022 to 2nd of January 2023
 */
export function handleDateRange(value) {
  if (!value) return "";
  // check if the value is an array which means its a date range
  if (Array.isArray(value)) {
    //format the array
    const [start, end] = value;
    // no starting date?
    if (!start) return "";
    // no end date? return the string with start date as the end date too.
    if (!end) {
      return moment(start).format("dddd, MMMM Do, YYYY");
    }
    // if start and end dates are the same, just return one date.
    if (start === end) {
      return moment(start).format("dddd, MMMM Do, YYYY");
    } else {
      //else return the date formatted with range.
      return (
        moment(start).format("dddd, MMMM Do, YYYY") +
        " to " +
        moment(end).format("dddd, MMMM Do, YYYY")
      );
    }
  } else {
    //if its a single date just return the formatted single date.
    return moment(value).format("dddd, MMMM Do, YYYY");
  }
}
