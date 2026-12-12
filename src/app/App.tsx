// APP: yagona Navbar + sahifalar (<Switch>) + Footer + umumiy oynalar (auth, toast/tasdiqlash).
import React, { useState } from "react";
import { Route, Switch } from "react-router-dom";
import HomePage from "./screens/homePage";
import OrdersPage from "./screens/ordersPage";
import PetsPage from "./screens/petsPage";
import ServicesPage from "./screens/servicesPage";
import BookPage from "./screens/bookPage";
import BookingsPage from "./screens/bookingsPage";
import NotificationsPage from "./screens/notificationsPage";
import ProductsPage from "./screens/productsPage";
import MyPage from "./screens/myPage";
import HelpPage from "./screens/helpPage";
import Navbar from "./components/headers/Navbar";
import Footer from "./components/footer";
import AuthenticationModal, { AuthMode } from "./components/auth";
import FeedbackHost from "./components/feedback";
import useBasket from "./hooks/useBasket";
import { useGlobals } from "./hooks/useGlobals";
import MemberService from "./services/MemberService";
import { isUnauthorized } from "./services/api";
import { toast } from "../lib/feedback";
import "../css/app.css";
import "../css/navbar.css";
import "../css/footer.css";
import "../css/components.css";

function App() {
  const { setAuthMember } = useGlobals();
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = useBasket();
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  /** HANDLERS */
  const handleLogoutRequest = async () => {
    try {
      await new MemberService().logout();
      setAuthMember(null);
      toast.success("You have been logged out.");
    } catch (err) {
      // 401 = cookie allaqachon yo'q (muddati tugagan) — natija baribir "chiqildi".
      if (isUnauthorized(err)) return setAuthMember(null);
      console.log(err);
      toast.error(err);
    }
  };

  return (
    <>
      <a href="#main-content" className="pf-skip-link">
        Skip to content
      </a>
      <Navbar
        cartItems={cartItems}
        onAdd={onAdd}
        onRemove={onRemove}
        onDelete={onDelete}
        onDeleteAll={onDeleteAll}
        onLoginClick={() => setAuthMode("login")}
        onSignupClick={() => setAuthMode("signup")}
        onLogout={handleLogoutRequest}
      />
      <main id="main-content" className="pf-main" tabIndex={-1}>
        <Switch>
          <Route path="/products">
            <ProductsPage onAdd={onAdd} />
          </Route>
          <Route path="/notifications">
            <NotificationsPage onLoginClick={() => setAuthMode("login")} onSignupClick={() => setAuthMode("signup")} />
          </Route>
          <Route path="/bookings">
            <BookingsPage onLoginClick={() => setAuthMode("login")} onSignupClick={() => setAuthMode("signup")} />
          </Route>
          <Route path="/book">
            <BookPage onLoginClick={() => setAuthMode("login")} onSignupClick={() => setAuthMode("signup")} />
          </Route>
          <Route path="/services">
            <ServicesPage />
          </Route>
          <Route path="/pets">
            <PetsPage />
          </Route>
          <Route path="/orders">
            <OrdersPage />
          </Route>
          <Route path="/my-page">
            <MyPage
              onLoginClick={() => setAuthMode("login")}
              onSignupClick={() => setAuthMode("signup")}
              onLogout={handleLogoutRequest}
            />
          </Route>
          <Route path="/help">
            <HelpPage />
          </Route>
          <Route path="/">
            <HomePage onAdd={onAdd} onSignupClick={() => setAuthMode("signup")} />
          </Route>
        </Switch>
      </main>
      <Footer />

      <AuthenticationModal
        mode={authMode}
        onClose={() => setAuthMode(null)}
        onSwitchMode={setAuthMode}
      />
      <FeedbackHost />
    </>
  );
}

export default App;
