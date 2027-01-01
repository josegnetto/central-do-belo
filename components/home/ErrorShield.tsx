"use client";

import { Component, type ReactNode } from "react";

/** Se um pedaço da página falhar, mostra `fallback` no lugar dele e o resto segue funcionando. */
export class ErrorShield extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
