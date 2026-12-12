// MUI THEME: "Warm cream" tizimi (css/index.css tokenlari bilan bir xil qiymatlar).
// Oq matnli tugmalar foni --action (#B84A33, 5.17:1); --primary (#E07A5F) oq matn foni sifatida ishlatilmaydi.
import { createTheme, Shadows } from "@mui/material/styles";
import shadow from "./shadow";
import typography from "./typography";

export const tokens = {
  bg: "#FBF7F2",
  surface: "#FFFFFF",
  sidebar: "#F3E9DD",
  border: "#EADBCB",
  primary: "#E07A5F",
  primaryDark: "#C8553D",
  action: "#B84A33",
  actionHover: "#A9442F",
  accentText: "#A9442F",
  primaryTint: "#FDE3D6",
  text: "#4A3426",
  textMuted: "#7A5E4C",
  font: '"Pretendard Variable", Pretendard, system-ui, -apple-system, "Segoe UI", sans-serif',
};

let theme = createTheme({
  palette: {
    mode: "light",
    background: { default: tokens.bg, paper: tokens.surface },
    // Asosiy tugma: oq matn + --action foni.
    primary: {
      main: tokens.action,
      dark: tokens.actionHover,
      light: tokens.primary,
      contrastText: "#FFFFFF",
    },
    // Ikkinchi darajali tugma: och tint fon + to'q matn (6.92:1).
    secondary: {
      main: tokens.primaryTint,
      dark: "#F8D2BF",
      light: "#FEF1EA",
      contrastText: "#7A3B22",
    },
    text: { primary: tokens.text, secondary: tokens.textMuted },
    divider: tokens.border,
    // Status ranglari: oq matn bilan hammasi >= 4.5:1.
    error: { main: "#B3261E", contrastText: "#FFFFFF" },
    success: { main: "#2E5A2A", contrastText: "#FFFFFF" },
    info: { main: tokens.textMuted, contrastText: "#FFFFFF" },
    warning: { main: "#6B5212", contrastText: "#FFFFFF" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: tokens.font,
    // Pretendard faqat 400 va 600 yuklanadi.
    fontWeightRegular: 400,
    fontWeightMedium: 600,
    fontWeightBold: 600,
    button: { textTransform: "none", fontWeight: 600 },
    ...typography,
  },
  shadows: shadow as Shadows,
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 10 } },
    },
    MuiPaper: {
      styleOverrides: { rounded: { borderRadius: 16 } },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: { background: tokens.bg, color: tokens.text },
      },
    },
  },
});

theme = createTheme(theme, {
  components: {
    MuiContainer: {
      styleOverrides: {
        maxWidthLg: {
          [theme.breakpoints.up("lg")]: { maxWidth: "1200px" },
        },
      },
    },
  },
});

export default theme;
