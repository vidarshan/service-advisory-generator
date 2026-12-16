const isRichTextEmpty = (value) => {
    // remove HTML tags and whitespaces
    const text = value.replace(/<[^>]*>/g, "").trim();
    return text === "";
}

export default isRichTextEmpty;