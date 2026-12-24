"use client";

import { Component, type ReactNode } from "react";

/**
 * Shows the fallback when a map cannot start, for example without WebGL 2. MapLibre throws while
 * rendering, and without this boundary the whole page would fail.
 */
export class MapBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children;
  }
}
