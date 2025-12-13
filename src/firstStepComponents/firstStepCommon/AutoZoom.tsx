import { useEffect, useRef } from "react";

export default function AutoZoom({ scale = 0.8, breakpoint = 1024, enabled = true }) {
  const currentScaleRef = useRef(scale);

  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;

    // Create wrapper
    let wrapper = document.getElementById("zoom-wrapper") as HTMLDivElement;
    if (!wrapper) {
      wrapper = document.createElement("div");
      wrapper.id = "zoom-wrapper";

      while (root.firstChild) wrapper.appendChild(root.firstChild);
      root.appendChild(wrapper);
    }

    const applyZoom = (customScale?: number) => {
      const scaleToApply = customScale !== undefined ? customScale : currentScaleRef.current;
      
      // If zoom is disabled, reset to normal scale
      if (!enabled) {
        root.style.overflow = "auto";
        wrapper.style.transform = "scale(1)";
        wrapper.style.margin = "0";
        wrapper.style.width = "100%";
        wrapper.style.height = "100%";
        wrapper.style.overflow = "auto";
        wrapper.style.position = "relative";
        return;
      }
      
      if (window.innerWidth >= breakpoint) {
        root.style.overflow = "hidden";

        wrapper.style.transform = `scale(${scaleToApply})`;
        wrapper.style.transformOrigin = "top center";

        // ⭐ DO NOT change width or flex → prevents layout breaking
        wrapper.style.width = "100%";
        wrapper.style.height = "100%";

        // ⭐ Center content visually
        wrapper.style.margin = "0 auto";

        // ⭐ Allow internal scrolling; hide global scrollbar
        wrapper.style.overflow = "auto";
        wrapper.style.position = "relative";
      } else {
        // Reset for mobile
        root.style.overflow = "auto";
        wrapper.style.transform = "scale(1)";
        wrapper.style.margin = "0";
      }
    };

    // Resize handler (must match event listener signature)
    const handleResize = () => {
      applyZoom();
    };

    // Handle keyboard zoom shortcuts (Ctrl + +, Ctrl + -, Ctrl + 0)
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle zoom shortcuts if zoom is enabled
      if (!enabled) return;
      
      // Check if Ctrl (or Cmd on Mac) is pressed
      if (e.ctrlKey || e.metaKey) {
        // Zoom in: Ctrl + + or Ctrl + =
        if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          if (window.innerWidth >= breakpoint) {
            currentScaleRef.current = Math.min(currentScaleRef.current + 0.1, 2); // Max 200%
            applyZoom(currentScaleRef.current);
          }
        }
        // Zoom out: Ctrl + -
        else if (e.key === '-') {
          e.preventDefault();
          if (window.innerWidth >= breakpoint) {
            currentScaleRef.current = Math.max(currentScaleRef.current - 0.1, 0.5); // Min 50%
            applyZoom(currentScaleRef.current);
          }
        }
        // Reset zoom: Ctrl + 0
        else if (e.key === '0') {
          e.preventDefault();
          if (window.innerWidth >= breakpoint) {
            currentScaleRef.current = scale;
            applyZoom(currentScaleRef.current);
          }
        }
      }
    };

    applyZoom();
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [scale, breakpoint, enabled]);

  return null;
}
