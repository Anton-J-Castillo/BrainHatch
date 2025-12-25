/* eslint-disable @typescript-eslint/no-explicit-any */
import Youtube from "@tiptap/extension-youtube";

export const AlignableYoutube = Youtube.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      textAlign: {
        default: "left",
        parseHTML: (element: any) =>
          element.style.textAlign || element.getAttribute("data-text-align"),
        renderHTML: (attributes: any) => {
          if (!attributes.textAlign) {
            return {};
          }
          return {
            "data-text-align": attributes.textAlign,
            style: `text-align: ${attributes.textAlign}`,
          };
        },
      },
    };
  },
});
