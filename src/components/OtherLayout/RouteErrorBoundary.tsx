import type { ReactNode } from 'react';
import { Component } from 'react';
import CalcHeader from './CalcHeader.tsx';

export default class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <>
          <CalcHeader />
          <div role="alert" className="p-8 text-center text-[#451e70]">
            <p>This page could not load. Please try again.</p>
            <button
              className="mt-4 rounded-lg bg-[#451e70] p-3 text-white"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
          </div>
        </>
      );
    }
    return this.props.children;
  }
}
