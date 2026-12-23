import { format, parseJSON } from "date-fns";

export const formatDate = (date) => {
    if (typeof date !== "string" || Number.isNaN(parseJSON(date))) {
        return "Invalid date"
    }
    const parsedDate = parseJSON(date)
    console.log("parsedDate", parsedDate)
    return format(new Date(parsedDate), "do MMMM yyyy")
}