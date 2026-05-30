"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { siteConfig } from "@/siteConfig";

interface BackgroundContextType {
  bgImage: string;
  bgBlur: number;
  bgImages: string[];
  setBgImage: (img: string) => void;
  setBgBlur: (blur: number) => void;
}

const BackgroundContext = createContext<BackgroundContextType>({
  bgImage: "",
  bgBlur: 0,
  bgImages: [],
  setBgImage: () => {},
  setBgBlur: () => {},
});

export function useBackground() {
  return useContext(BackgroundContext);
}

export function BackgroundProvider({ children }: { children: ReactNode }) {
  const [bgImage, setBgImage] = useState("");
  const [bgBlur, setBgBlur] = useState(20);
  const [bgImages, setBgImages] = useState<string[]>(siteConfig.bgImages);
  const [mounted, setMounted] = useState(false);

  // Fetch dynamic background images from API
  useEffect(() => {
    async function fetchBgImages() {
      try {
        const res = await fetch("/api/site-config/bg_images");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setBgImages(data);
          }
        }
      } catch {
        // Keep fallback from siteConfig.bgImages
      }
    }
    fetchBgImages();
  }, []);

  // Restore saved image / select default after bgImages is resolved
  useEffect(() => {
    if (bgImages.length === 0) return;
    const savedImg = localStorage.getItem("bg-image");
    const savedBlur = localStorage.getItem("bg-blur");

    if (savedImg && bgImages.includes(savedImg)) {
      setBgImage(savedImg);
    } else {
      setBgImage(bgImages[bgImages.length - 1]);
    }

    setBgBlur(savedBlur ? Number(savedBlur) : 20);
    setMounted(true);
  }, [bgImages]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("bg-image", bgImage);
    }
  }, [bgImage, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("bg-blur", String(bgBlur));
    }
  }, [bgBlur, mounted]);

  if (!mounted) return null;

  return (
    <BackgroundContext.Provider value={{ bgImage, bgBlur, bgImages, setBgImage, setBgBlur }}>
      {children}
    </BackgroundContext.Provider>
  );
}
