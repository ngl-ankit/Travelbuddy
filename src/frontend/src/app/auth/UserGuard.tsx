import type * as React from "react";

export const UserGuard = (props: {
  children: React.ReactNode;
}) => {
  // Auth is disabled - render children without authentication check
  return <>{props.children}</>;
};
