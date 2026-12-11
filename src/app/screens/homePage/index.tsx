// HOME PAGE: bosh sahifa. Burak formati: actionDispatch + useEffect'da Service chaqiruvlari -> Redux slice.
// Har bo'limning yuklanish holati (loading / ready / error) shu yerda saqlanadi va bo'limga beriladi.
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import Hero from "./Hero";
import ServicesSection from "./ServicesSection";
import GroomersSection from "./GroomersSection";
import ProductsSection from "./ProductsSection";
import WhySection from "./WhySection";
import TopMembers from "./TopMembers";
import {
  setGroomers,
  setNewProducts,
  setPopularProducts,
  setServices,
  setTopUsers,
} from "./slice";
import ServiceService from "../../services/ServiceService";
import GroomerService from "../../services/GroomerService";
import ProductService from "../../services/ProductServices";
import MemberService from "../../services/MemberService";
import { Groomer, Service } from "../../../lib/types/service";
import { Product } from "../../../lib/types/product";
import { Member } from "../../../lib/types/member";
import { CartItem } from "../../../lib/types/search";
import { AddResult } from "../../../lib/basket";
import { LoadStatus } from "../../../lib/types/common";
import "../../../css/home.css";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setServices: (data: Service[]) => dispatch(setServices(data)),
  setGroomers: (data: Groomer[]) => dispatch(setGroomers(data)),
  setPopularProducts: (data: Product[]) => dispatch(setPopularProducts(data)),
  setNewProducts: (data: Product[]) => dispatch(setNewProducts(data)),
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
});

type SectionKey = "services" | "groomers" | "popular" | "fresh" | "members";

const HOME_PRODUCT_LIMIT = 4;

interface HomePageProps {
  onAdd: (item: CartItem) => AddResult;
  onSignupClick: () => void; // hero'dagi "Sign up" (login bo'lmaganda)
}

export default function HomePage({ onAdd, onSignupClick }: HomePageProps) {
  const { setServices, setGroomers, setPopularProducts, setNewProducts, setTopUsers } =
    actionDispatch(useDispatch());
  const [status, setStatus] = useState<Record<SectionKey, LoadStatus>>({
    services: "loading",
    groomers: "loading",
    popular: "loading",
    fresh: "loading",
    members: "loading",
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

    const product = new ProductService();
    product
      .getProducts({ page: 1, limit: HOME_PRODUCT_LIMIT, order: "productViews" })
      .then((data) => {
        setPopularProducts(data);
        done("popular", "ready");
      })
      .catch(() => done("popular", "error"));

    product
      .getProducts({ page: 1, limit: HOME_PRODUCT_LIMIT, order: "createdAt" })
      .then((data) => {
        setNewProducts(data);
        done("fresh", "ready");
      })
      .catch(() => done("fresh", "error"));

    new MemberService()
      .getTopUsers()
      .then((data) => {
        setTopUsers(data);
        done("members", "ready");
      })
      .catch(() => done("members", "error"));

    return () => {
      active = false;
    };
    // actionDispatch har renderda yangi obyekt beradi — ma'lumot faqat sahifa ochilganda bir marta yuklanadi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pf-home">
      <Hero onSignupClick={onSignupClick} />
      <ServicesSection status={status.services} />
      <GroomersSection status={status.groomers} />
      <ProductsSection kind="popular" status={status.popular} onAdd={onAdd} />
      <ProductsSection kind="new" status={status.fresh} onAdd={onAdd} />
      <WhySection />
      <TopMembers status={status.members} />
    </div>
  );
}
