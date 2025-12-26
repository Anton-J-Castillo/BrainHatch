/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "@tiptap/extension-image";
import { mergeAttributes } from "@tiptap/core";

export const ResizableImage = Image.extend({
  name: "image", // Keep it as 'image' to use standard setImage command

  addAttributes() {
    return {
      ...(this as any).parent?.(),
      width: {
        default: "100%",
        parseHTML: (element: any) =>
          element.getAttribute("width") || element.style.width,
        renderHTML: (attributes: any) => {
          return { width: attributes.width };
        },
      },
      height: {
        default: "auto",
        parseHTML: (element: any) =>
          element.getAttribute("height") || element.style.height,
        renderHTML: (attributes: any) => {
          return { height: attributes.height };
        },
      },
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

  addNodeView() {
    return ({ node, editor }: any) => {
      const container = document.createElement("div");
      container.className = "resizable-image-wrapper";
      container.style.textAlign = node.attrs.textAlign || "left";
      container.style.width = "100%";
      container.style.margin = "1.5rem 0";
      container.style.display = "block";

      const img = document.createElement("img");
      img.src = node.attrs.src;
      img.alt = node.attrs.alt || "";

      const width = node.attrs.width;
      const height = node.attrs.height;

      // Ensure units for numeric values in editor
      img.style.width =
        typeof width === "number" || /^\d+$/.test(width) ? `${width}px` : width;
      img.style.height =
        typeof height === "number" || /^\d+$/.test(height)
          ? `${height}px`
          : height;

      img.style.maxWidth = "100%";
      img.style.display = "inline-block";
      img.style.borderRadius = "0.75rem";
      img.style.transition = "transform 0.2s, box-shadow 0.2s";

      if (editor.isEditable) {
        img.style.cursor = "pointer";
        container.addEventListener("mouseenter", () => {
          img.style.boxShadow = "0 0 0 2px var(--primary)";
        });
        container.addEventListener("mouseleave", () => {
          img.style.boxShadow = "none";
        });
      }

      container.appendChild(img);

      return {
        dom: container,
        update: (updatedNode: any) => {
          if (updatedNode.type.name !== "image") return false;

          img.src = updatedNode.attrs.src;
          container.style.textAlign = updatedNode.attrs.textAlign || "left";

          const w = updatedNode.attrs.width;
          const h = updatedNode.attrs.height;
          img.style.width =
            typeof w === "number" || /^\d+$/.test(w) ? `${w}px` : w;
          img.style.height =
            typeof h === "number" || /^\d+$/.test(h) ? `${h}px` : h;

          return true;
        },
      };
    };
  },

  renderHTML({ HTMLAttributes }: any) {
    const textAlign = HTMLAttributes.textAlign || "left";

    // Ensure units for numeric values in final output
    const width = HTMLAttributes.width || "100%";
    const height = HTMLAttributes.height || "auto";

    const finalWidth =
      typeof width === "number" || /^\d+$/.test(width) ? `${width}px` : width;
    const finalHeight =
      typeof height === "number" || /^\d+$/.test(height)
        ? `${height}px`
        : height;

    return [
      "div",
      {
        class: "image-wrapper",
        style: `text-align: ${textAlign}; width: 100%; margin: 1.5rem 0; display: block;`,
      },
      [
        "img",
        mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
          style: `width: ${finalWidth}; height: ${finalHeight}; max-width: 100%; display: inline-block; border-radius: 0.75rem;`,
        }),
      ],
    ];
  },
});
