// PETS PAGE (faqat login): /pets — ro'yxat, /pets/new — qo'shish, /pets/:petId/edit — tahrirlash,
// /pets/:petId — pet sahifasi. Login tekshiruvi tugaguncha skeleton, login bo'lmasa bosh sahifaga.
import React, { useEffect } from "react";
import { Container, Skeleton } from "@mui/material";
import { Route, Switch, useHistory, useRouteMatch } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import PetList from "./PetList";
import PetForm from "./PetForm";
import PetDetail from "./PetDetail";
import "../../../css/pets.css";

export default function PetsPage() {
  const { path } = useRouteMatch();
  const history = useHistory();
  const { authMember, authChecked } = useGlobals();

  useEffect(() => {
    if (authChecked && !authMember) history.replace("/");
  }, [authChecked, authMember, history]);

  if (!authChecked || !authMember) {
    return (
      <div className="pf-page" aria-busy="true">
        <Container>
          <Skeleton variant="text" width={220} height={56} />
          <Skeleton variant="rectangular" height={240} sx={{ mt: 3, borderRadius: 4 }} />
        </Container>
      </div>
    );
  }

  return (
    <Switch>
      <Route exact path={`${path}/new`}>
        <PetForm />
      </Route>
      <Route exact path={`${path}/:petId/edit`}>
        <PetForm />
      </Route>
      <Route exact path={`${path}/:petId`}>
        <PetDetail />
      </Route>
      <Route exact path={path}>
        <PetList />
      </Route>
    </Switch>
  );
}
