export const SECTION_TYPES = {
  about: { label: "About the Event", content: () => ({ text: "", highlights: [] }) },
  schedule: { label: "Event Schedule", content: () => ({ items: [] }) },
  speakers: { label: "Speakers / Guests", content: () => ({ items: [] }) },
  sponsors: { label: "Sponsors", content: () => ({ items: [] }) },
  venue: { label: "Venue Details", content: () => ({ text: "", mapLink: "" }) },
  faqs: { label: "FAQs", content: () => ({ items: [] }) },
  contact: { label: "Contact Information", content: () => ({ text: "" }) },
};


export const isSectionEmpty = ({ type, content = {} }) => {
  if (type === "venue" || type === "contact") return false;
  if (type === "about") return !content.text?.trim() && !content.highlights?.length;
  return !content.items?.length;
};