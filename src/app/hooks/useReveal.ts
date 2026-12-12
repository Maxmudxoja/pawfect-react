// useReveal: element ekranga kirganda bir marta true bo'ladi (IntersectionObserver).
// Bo'lim kartochkalarining "suzib kirish" animatsiyasi uchun: CSS (css/home.css, .pf-reveal) faqat
// prefers-reduced-motion: no-preference da yashirin boshlanadi, shuning uchun harakat cheklangan bo'lsa hammasi darhol ko'rinadi.
import { useEffect, useRef, useState } from "react";

export default function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || visible) return;
    // Eski brauzer: kuzatuvchi yo'q — darhol ko'rsatamiz.
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return { ref, visible };
}
