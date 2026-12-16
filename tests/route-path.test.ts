import { expect, it } from "vitest";
import { buildRoutePath, lengthAtY } from "@/lib/route-path";

it("needs two points to draw a route", () => {
  expect(buildRoutePath([])).toBe("");
  expect(buildRoutePath([{ x: 1, y: 1 }])).toBe("");
});

it("joins stops with curves that leave and arrive vertically", () => {
  expect(buildRoutePath([{ x: 0, y: 0 }, { x: 100, y: 200 }])).toBe("M 0 0 C 0 100 100 100 100 200");
});

it("drops stops that would send the route backwards", () => {
  expect(buildRoutePath([{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 0, y: 100 }])).toBe("M 0 0 C 0 50 0 50 0 100");
});

it("finds how far along the route a height is", () => {
  const pointAt = (length: number) => ({ x: 0, y: length / 2 });
  expect(lengthAtY(pointAt, 1000, -10)).toBe(0);
  expect(lengthAtY(pointAt, 1000, 250)).toBeCloseTo(500, 0);
  expect(lengthAtY(pointAt, 1000, 900)).toBe(1000);
});
