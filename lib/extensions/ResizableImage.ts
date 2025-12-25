/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "@tiptap/extension-image";
import { mergeAttributes } from "@tiptap/core";

export const ResizableImage = Image.extend({
  name: "resizableImage",

  addAttributes() {
    return {
      src: {
        default: null,
      },
      alt: {
        default: null,
      },
      title: {
        default: null,
      },
      width: {
        default: null,
        parseHTML: (element: any) => element.getAttribute("width"),
        renderHTML: (attributes: any) => {
          if (!attributes.width) {
            return {};
          }
          return { width: attributes.width };
        },
      },
      height: {
        default: null,
        parseHTML: (element: any) => element.getAttribute("height"),
        renderHTML: (attributes: any) => {
          if (!attributes.height) {
            return {};
          }
          return { height: attributes.height };
        },
      },
      style: {
        default: null,
        parseHTML: (element: any) => element.getAttribute("style"),
        renderHTML: (attributes: any) => {
          if (!attributes.style) {
            return {};
          }
          return { style: attributes.style };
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
    return ({ node, getPos, editor }: any) => {
      const container = document.createElement("div");
      container.className = "resizable-image-container";
      container.style.cssText =
        "position: relative; display: block; max-width: 100%; margin: 1rem 0;";

      const img = document.createElement("img");
      img.src = node.attrs.src;
      img.alt = node.attrs.alt || "";
      img.title = node.attrs.title || "";

      if (node.attrs.width) {
        img.style.width = node.attrs.width;
      }
      if (node.attrs.height) {
        img.style.height = node.attrs.height;
      }
      if (node.attrs.style) {
        img.style.cssText += node.attrs.style;
      }

      img.style.maxWidth = "100%";
      img.style.height = "auto";
      img.style.display = "block";

      container.appendChild(img);

      // Add resize handle
      if (editor.isEditable) {
        const resizeHandle = document.createElement("div");
        resizeHandle.className = "resize-handle";
        resizeHandle.style.cssText = `
          position: absolute;
          bottom: 0;
          right: 0;
          width: 12px;
          height: 12px;
          background: #3b82f6;
          cursor: nwse-resize;
          border-radius: 2px;
          border: 1px solid white;
        `;

        let isResizing = false;
        let startX = 0;
        let startWidth = 0;

        resizeHandle.addEventListener("mousedown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          isResizing = true;
          startX = e.clientX;
          startWidth = img.offsetWidth;

          // Prevent text selection during resize
          document.body.style.userSelect = "none";

          const onMouseMove = (moveEvent: MouseEvent) => {
            if (!isResizing) return;
            moveEvent.preventDefault();

            const diff = moveEvent.clientX - startX;
            const newWidth = Math.max(100, startWidth + diff);
            img.style.width = `${newWidth}px`;
          };

          const onMouseUp = () => {
            if (!isResizing) return;
            isResizing = false;

            // Restore text selection
            document.body.style.userSelect = "";

            if (typeof getPos === "function") {
              editor.commands.updateAttributes("resizableImage", {
                width: img.style.width,
              });
            }

            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
          };

          document.addEventListener("mousemove", onMouseMove);
          document.addEventListener("mouseup", onMouseUp);
        });

        container.appendChild(resizeHandle);
      }

      return {
        dom: container,
        update: (updatedNode: any) => {
          if (updatedNode.type.name !== "resizableImage") {
            return false;
          }
          img.src = updatedNode.attrs.src;
          img.alt = updatedNode.attrs.alt || "";
          if (updatedNode.attrs.width) {
            img.style.width = updatedNode.attrs.width;
          }
          return true;
        },
      };
    };
  },

  renderHTML({ HTMLAttributes }: any) {
    return [
      "img",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes),
    ];
  },
});
