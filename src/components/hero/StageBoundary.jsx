import { Component } from "react";

/** If the 3D scene fails to load or crashes, drop it and keep the page (and the static drawing). */
class StageBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default StageBoundary;
