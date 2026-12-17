import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled application error:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.hash = "#/home";
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="container section-pad empty-state" style={{ textAlign: "center" }}>
          <p>Something went wrong while loading this page.</p>
          <button className="button button-dark" onClick={this.handleReload}>Back to home</button>
        </main>
      );
    }
    return this.props.children;
  }
}
