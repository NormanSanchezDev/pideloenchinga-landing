"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { House } from "lucide-react";
import { Map, MapMarker, MapRoute, MarkerContent, RouteMarker, RouteProgress } from "@/components/ui/map";
import { deliveryRoute } from "@/lib/delivery-route";

const tripMilliseconds = 9000;
const frameMilliseconds = 50;
const restingProgress = 0.65;
const basemapStyles = {
  dark: "https://tiles.openfreemap.org/styles/dark",
  light: "https://tiles.openfreemap.org/styles/positron",
};

/**
 * Advances the courier from the start to the end of the route in a loop.
 *
 * Holds a fixed position while `moving` is false.
 */
function useTripProgress(moving: boolean) {
  const [progress, setProgress] = useState(restingProgress);

  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      if (now - previous < frameMilliseconds) return;
      elapsed += previous ? Math.min(now - previous, frameMilliseconds * 2) : 0;
      previous = now;
      setProgress((elapsed % tripMilliseconds) / tripMilliseconds);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [moving]);

  return progress;
}

/**
 * Illustrative tilted map with a courier travelling to the delivery address.
 */
export function RouteMapScene({ moving }: { moving: boolean }) {
  const progress = useTripProgress(moving);
  const destination = deliveryRoute[deliveryRoute.length - 1];

  return (
    <Map styles={basemapStyles} center={[-99.1664, 19.4162]} zoom={13.6} pitch={55} bearing={-18} interactive={false}>
      <MapRoute coordinates={deliveryRoute} progress={progress} color="#587362" width={4} opacity={1} interactive={false}>
        <RouteProgress color="#e8773a" width={5} />
        <RouteMarker at="progress">
          <MarkerContent>
            <Image className="route-courier" src="/brand/isotype.svg" alt="" width={34} height={34} />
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
