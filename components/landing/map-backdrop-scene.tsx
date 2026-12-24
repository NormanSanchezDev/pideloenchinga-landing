"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { House } from "lucide-react";
import { Map, MapMarker, MapRoute, MarkerContent, RouteMarker, RouteProgress, type MapRef } from "@/components/ui/map";
import { deliveryRoute } from "@/lib/delivery-route";

const tripMilliseconds = 14000;
const frameMilliseconds = 50;
const baseBearing = -18;
const basemapStyles = {
  dark: "https://tiles.openfreemap.org/styles/dark",
  light: "https://tiles.openfreemap.org/styles/positron",
};

/**
 * Tilted street map that slowly swings around while a courier rides the route.
 */
export function MapBackdropScene({ moving }: { moving: boolean }) {
  const map = useRef<MapRef>(null);
  const elapsed = useRef(0);
  const [progress, setProgress] = useState(0.4);
  const destination = deliveryRoute[deliveryRoute.length - 1];

  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let previous = 0;
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      if (now - previous < frameMilliseconds) return;
      elapsed.current += previous ? Math.min(now - previous, frameMilliseconds * 2) : 0;
      previous = now;
      map.current?.setBearing(baseBearing + Math.sin(elapsed.current / 6000) * 22);
      setProgress((elapsed.current % tripMilliseconds) / tripMilliseconds);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [moving]);

  return (
    <Map ref={map} styles={basemapStyles} center={[-98.8033, 19.2025]} zoom={15.4} pitch={60} bearing={baseBearing} interactive={false} attributionControl={false}>
      <MapRoute coordinates={deliveryRoute} progress={progress} color="#587362" width={6} opacity={1} interactive={false}>
        <RouteProgress color="#e8773a" width={7} />
        <RouteMarker at="progress">
          <MarkerContent>
            <Image className="route-courier" src="/brand/isotype.svg" alt="" width={44} height={44} />
          </MarkerContent>
        </RouteMarker>
      </MapRoute>
      <MapMarker longitude={destination[0]} latitude={destination[1]}>
        <MarkerContent>
          <span className="route-home"><House aria-hidden="true" /></span>
        </MarkerContent>
      </MapMarker>
    </Map>
  );
}
