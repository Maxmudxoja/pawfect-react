// DIVIDER: oddiy chiziq/bo'shliq. styled-components o'rniga MUI styled (emotion) bilan, API o'zgarmagan.
import React from "react";
import { styled } from "@mui/material/styles";

export interface IDividerProps {
  width?: string;
  height?: string;
  bg?: string;
}

// width / height / bg DOM atributiga tushmasligi uchun shouldForwardProp bilan filtrlanadi.
const DividerComponent = styled("span", {
  shouldForwardProp: (prop) => !["width", "height", "bg"].includes(String(prop)),
})<IDividerProps>(({ width, height, bg }) => ({
  display: "flex",
  minWidth: width?.endsWith("%") ? width : `${width ?? 0}px`,
  minHeight: height?.endsWith("%") ? height : `${height ?? 0}px`,
  background: bg ?? "var(--border)",
}));

function Divider(props: IDividerProps) {
  return <DividerComponent aria-hidden="true" {...props} />;
}

export default Divider;
