// NAVBAR: barcha sahifalar uchun bitta yuqori panel (Burak'dagi HomeNavbar + OtherNavbar o'rniga).
// Chapda logo, o'rtada bo'limlar, o'ngda bildirishnomalar (login bo'lsa), savat va login / profil menyusi. md dan kichik ekranda bo'limlar Drawer ichida.
// Login holati tekshirilguncha (authChecked = false) login tugmalari ham, avatar ham ko'rsatilmaydi — "miltillash" bo'lmasin.
import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import Logout from "@mui/icons-material/Logout";
import PersonOutline from "@mui/icons-material/PersonOutline";
import { NavLink, useHistory } from "react-router-dom";
import Basket from "./Basket";
import NotificationBell from "./NotificationBell";
import Logo from "../logo";
import { CartItem } from "../../../lib/types/search";
import { AddResult } from "../../../lib/basket";
import { useGlobals } from "../../hooks/useGlobals";
import { serverApi } from "../../../lib/config";

interface NavbarProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => AddResult;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  onLoginClick: () => void;
  onSignupClick: () => void;
  onLogout: () => void;
}

interface NavItem {
  to: string;
  label: string;
  exact?: boolean;
  authOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Home", exact: true },
  { to: "/services", label: "Grooming" },
  { to: "/products", label: "Shop" },
  { to: "/pets", label: "My pets", authOnly: true },
  { to: "/bookings", label: "Bookings", authOnly: true },
  { to: "/orders", label: "Orders", authOnly: true },
  { to: "/help", label: "Help" },
];

export default function Navbar(props: NavbarProps) {
  const {
    cartItems,
    onAdd,
    onRemove,
    onDelete,
    onDeleteAll,
    onLoginClick,
    onSignupClick,
    onLogout,
  } = props;
  const { authMember, authChecked } = useGlobals();
  const history = useHistory();

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const items = NAV_ITEMS.filter((item) => !item.authOnly || authMember);
  const avatarSrc = authMember?.memberImage
    ? `${serverApi}/${authMember.memberImage}`
    : undefined;

  /** HANDLERS */
  const closeDrawer = () => setDrawerOpen(false);
  const closeMenu = () => setMenuAnchor(null);

  const goToMyPage = () => {
    closeMenu();
    history.push("/member-page");
  };

  const logoutHandler = () => {
    closeMenu();
    closeDrawer();
    onLogout();
  };

  const renderLinks = (onNavigate?: () => void) =>
    items.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        exact={item.exact}
        className="pf-nav-link"
        activeClassName="is-active"
        onClick={onNavigate}
      >
        {item.label}
      </NavLink>
    ));

  const renderAuthButtons = (onNavigate?: () => void) => (
    <>
      <Button
        variant="text"
        color="inherit"
        onClick={() => {
          onNavigate?.();
          onLoginClick();
        }}
      >
        Log in
      </Button>
      <Button
        variant="contained"
        onClick={() => {
          onNavigate?.();
          onSignupClick();
        }}
      >
        Sign up
      </Button>
    </>
  );

  return (
    <header className="pf-navbar">
      <Container className="pf-navbar-inner">
        <NavLink to="/" className="pf-navbar-brand" aria-label="Pawfect home">
          <Logo size={34} />
        </NavLink>

        <nav className="pf-navbar-links" aria-label="Main">
          {renderLinks()}
        </nav>

        <Box className="pf-navbar-actions">
          {authMember && <NotificationBell />}
          <Basket
            cartItems={cartItems}
            onAdd={onAdd}
            onRemove={onRemove}
            onDelete={onDelete}
            onDeleteAll={onDeleteAll}
            onLoginClick={onLoginClick}
          />

          {authChecked && !authMember && (
            <Box className="pf-navbar-auth">{renderAuthButtons()}</Box>
          )}

          {authMember && (
            <>
              <IconButton
                onClick={(e) => setMenuAnchor(e.currentTarget)}
                aria-label="Account menu"
                aria-haspopup="true"
                aria-controls={menuAnchor ? "account-menu" : undefined}
                aria-expanded={menuAnchor ? "true" : undefined}
                sx={{ p: 0.5 }}
              >
                <Avatar
                  src={avatarSrc}
                  alt={authMember.memberNick}
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: "secondary.main",
                    color: "secondary.contrastText",
                    fontSize: 16,
                  }}
                >
                  {authMember.memberNick.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu
                id="account-menu"
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={closeMenu}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                PaperProps={{ sx: { mt: 1, minWidth: 200 } }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <strong>{authMember.memberNick}</strong>
                  <div className="pf-muted">{authMember.memberPoints} points</div>
                </Box>
                <Divider />
                <MenuItem onClick={goToMyPage}>
                  <ListItemIcon>
                    <PersonOutline fontSize="small" />
                  </ListItemIcon>
                  My page
                </MenuItem>
                <MenuItem onClick={logoutHandler}>
                  <ListItemIcon>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  Log out
                </MenuItem>
              </Menu>
            </>
          )}

          <IconButton
            className="pf-navbar-burger"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-controls="mobile-menu"
            aria-expanded={drawerOpen ? "true" : undefined}
          >
            <MenuIcon />
          </IconButton>
        </Box>
      </Container>

      <Drawer anchor="right" open={drawerOpen} onClose={closeDrawer}>
        <Box id="mobile-menu" className="pf-drawer">
          <Box className="pf-drawer-head">
            <Logo size={28} />
            <IconButton onClick={closeDrawer} aria-label="Close menu">
              <CloseIcon />
            </IconButton>
          </Box>
          <nav className="pf-drawer-links" aria-label="Main">
            {renderLinks(closeDrawer)}
            {authMember && (
              <NavLink
                to="/member-page"
                className="pf-nav-link"
                activeClassName="is-active"
                onClick={closeDrawer}
              >
                My page
              </NavLink>
            )}
          </nav>
          {authChecked && !authMember && (
            <Box className="pf-drawer-auth">{renderAuthButtons(closeDrawer)}</Box>
          )}
          {authMember && (
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Logout />}
              onClick={logoutHandler}
              sx={{ mt: 2 }}
            >
              Log out
            </Button>
          )}
        </Box>
      </Drawer>
    </header>
  );
}
