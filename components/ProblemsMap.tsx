"use client";

import { useEffect, useRef } from "react";
import type * as Leaflet from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Problem } from "@/lib/types";
import { useLanguage, type TranslateVars } from "@/components/LanguageProvider";

interface ProblemsMapProps {
  problems: Problem[];
}

// Default view (Bangladesh) used until there are pins to fit the map around.
const DEFAULT_CENTER: [number, number] = [23.685, 90.3563];
const DEFAULT_ZOOM = 7;

type LocatedProblem = Problem & { latitude: number; longitude: number };

function isLocated(problem: Problem): problem is LocatedProblem {
  return (
    typeof problem.latitude === "number" &&
    typeof problem.longitude === "number" &&
    Number.isFinite(problem.latitude) &&
    Number.isFinite(problem.longitude)
  );
}

/** Gold teardrop pin built with a divIcon, so no marker image assets are needed. */
function goldPinIcon(L: typeof Leaflet): Leaflet.DivIcon {
  return L.divIcon({
    className: "shonali-gold-pin",
    html: [
      '<span style="position:relative;display:block;width:28px;height:28px;',
      "transform:rotate(-45deg);border-radius:50% 50% 50% 0;",
      "background:#F5B301;border:2px solid #171717;",
      'box-shadow:0 2px 6px rgba(0,0,0,0.35);">',
      '<span style="position:absolute;left:50%;top:50%;width:10px;height:10px;',
      "transform:translate(-50%,-50%);border-radius:9999px;background:#171717;",
      '"></span></span>',
    ].join(""),
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  });
}

/**
 * Popup built with DOM APIs and textContent so user-supplied titles/cities
 * can never inject markup into the page.
 */
function buildPopup(
  problem: LocatedProblem,
  t: (source: string, vars?: TranslateVars) => string
): HTMLElement {
  const container = document.createElement("div");
  container.style.minWidth = "180px";
  container.style.fontFamily = "inherit";

  const category = document.createElement("span");
  category.textContent = t(problem.category || "Other");
  category.style.display = "inline-block";
  category.style.padding = "2px 8px";
  category.style.borderRadius = "9999px";
  category.style.background = "rgba(245,179,1,0.18)";
  category.style.color = "#171717";
  category.style.fontSize = "11px";
  category.style.fontWeight = "700";
  category.style.textTransform = "uppercase";
  category.style.letterSpacing = "0.04em";
  container.appendChild(category);

  const title = document.createElement("h3");
  title.textContent = problem.title;
  title.style.margin = "8px 0 4px";
  title.style.fontSize = "15px";
  title.style.fontWeight = "700";
  title.style.lineHeight = "1.35";
  title.style.color = "#171717";
  container.appendChild(title);

  const place = [problem.city, problem.country].filter(Boolean).join(", ");
  if (place) {
    const location = document.createElement("p");
    location.textContent = place;
    location.style.margin = "0 0 10px";
    location.style.fontSize = "13px";
    location.style.color = "#525252";
    container.appendChild(location);
  }

  const link = document.createElement("a");
  link.href = `/problems/${encodeURIComponent(String(problem.id))}`;
  link.textContent = t("View problem →");
  link.style.display = "inline-block";
  link.style.padding = "6px 12px";
  link.style.borderRadius = "6px";
  link.style.background = "#F5B301";
  link.style.color = "#171717";
  link.style.fontSize = "13px";
  link.style.fontWeight = "700";
  link.style.textDecoration = "none";
  container.appendChild(link);

  return container;
}

export default function ProblemsMap({ problems }: ProblemsMapProps) {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markersRef = useRef<Leaflet.LayerGroup | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderMap() {
      // Leaflet references `window` at import time, so load it lazily in the
      // browser instead of at module scope (keeps SSR/prerendering safe).
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      if (!mapRef.current) {
        const map = L.map(containerRef.current, {
          scrollWheelZoom: true,
        }).setView(DEFAULT_CENTER, DEFAULT_ZOOM);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
        }).addTo(map);

        markersRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;
      }

      const map = mapRef.current;
      const markers = markersRef.current;
      if (!markers) return;

      markers.clearLayers();

      const located = problems.filter(isLocated);
      const icon = goldPinIcon(L);

      for (const problem of located) {
        L.marker([problem.latitude, problem.longitude], {
          icon,
          title: problem.title,
          alt: problem.title,
        })
          .bindPopup(buildPopup(problem, t))
          .addTo(markers);
      }

      if (located.length === 1) {
        map.setView([located[0].latitude, located[0].longitude], 13);
      } else if (located.length > 1) {
        const bounds = L.latLngBounds(
          located.map(
            (problem) =>
              [problem.latitude, problem.longitude] as [number, number]
          )
        );
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      } else {
        map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
      }
    }

    renderMap().catch(() => {
      // If Leaflet fails to load (e.g. offline), the page still lists the
      // problems below the map, so there is nothing else to surface here.
    });

    return () => {
      cancelled = true;
    };
  }, [problems, t]);

  // Tear the map down on unmount so React strict-mode remounts and route
  // changes never leave a second Leaflet instance bound to the container.
  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={t("Map of community problems")}
      className="z-0 h-[60vh] min-h-[380px] w-full overflow-hidden rounded-2xl border border-neutral-200 shadow-sm [&_.leaflet-popup-content]:m-4"
    />
  );
}
