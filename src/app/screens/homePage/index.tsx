// HOME PAGE: bosh sahifa. Burak formati: actionDispatch + useEffect'da Service chaqiruvlari -> Redux slice.
// Har bo'limning yuklanish holati (loading / ready / error) shu yerda saqlanadi va bo'limga beriladi.
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import Hero from "./Hero";
import ServicesSection from "./ServicesSection";
import GroomersSection from "./GroomersSection";
import { setGroomers, setServices } from "./slice";
import ServiceService from "../../services/ServiceService";
import GroomerService from "../../services/GroomerService";
import { Groomer, Service } from "../../../lib/types/service";
import { LoadStatus } from "../../../lib/types/common";
import "../../../css/home.css";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setServices: (data: Service[]) => dispatch(setServices(data)),
  setGroomers: (data: Groomer[]) => dispatch(setGroomers(data)),
});

type SectionKey = "services" | "groomers";

export default function HomePage() {
  const { setServices, setGroomers } = actionDispatch(useDispatch());
  const [status, setStatus] = useState<Record<SectionKey, LoadStatus>>({
    services: "loading",
    groomers: "loading",
  });

  useEffect(() => {
    let active = true;
    const done = (key: SectionKey, value: LoadStatus) => {
      if (active) setStatus((prev) => ({ ...prev, [key]: value }));
    };

    new ServiceService()
      .getServices()
      .then((data) => {
        setServices(data);
        done("services", "ready");
      })
      .catch(() => done("services", "error"));

    new GroomerService()
      .getGroomers()
      .then((data) => {
        setGroomers(data);
        done("groomers", "ready");
      })
      .catch(() => done("groomers", "error"));

    return () => {
      active = false;
    };
    // actionDispatch har renderda yangi obyekt beradi — ma'lumot faqat sahifa ochilganda bir marta yuklanadi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pf-home">
      <Hero />
      <ServicesSection status={status.services} />
      <GroomersSection status={status.groomers} />
    </div>
  );
}
