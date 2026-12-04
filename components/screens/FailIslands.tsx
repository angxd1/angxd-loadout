"use client";

import dynamic from "next/dynamic";

/*
 * The root not-found boundary sits in every page's tree, so a static import
 * would ship the 404's menu, keys and pad code to every route (recruiter mode
 * included). Loading the islands lazily keeps that code off every other
 * route; they still render on the server, so the 404 works without JS.
 */
export const FailMenu = dynamic(() => import("./FailMenu").then((m) => m.FailMenu));
export const FailReadouts = dynamic(() => import("./FailMenu").then((m) => m.FailReadouts));
export const FailHints = dynamic(() => import("./FailMenu").then((m) => m.FailHints));
