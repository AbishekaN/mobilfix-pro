"use client";

import { Suspense } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BatteryCharging, CircuitBoard, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
import { BrandLogo } from "./brand-logo";
import { LanguageSwitcher } from "./language-switcher";

export function HomeLanding() {
  const t = useTranslations();
  const reduceMotion = useReducedMotion();

  const cards = [
    { icon: BatteryCharging, title: t("home.accessoriesTitle"), description: t("home.accessoriesDescription") },
    { icon: CircuitBoard, title: t("home.partsTitle"), description: t("home.partsDescription") },
    { icon: Wrench, title: t("home.repairsTitle"), description: t("home.repairsDescription") },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-white">
      <header className="border-b border-zinc-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-[54px] w-[94px] rounded-full border border-zinc-200 bg-white p-1"
              />
            }
          >
            <LanguageSwitcher />
          </Suspense>
        </div>
      </header>

      <main>
        <section className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_0.85fr] lg:px-8 lg:py-28">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-10"
          >
            <p className="mb-5 inline-flex rounded-full bg-brand-yellow px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
              MobilFix Pro
            </p>
            <h1 className="font-heading text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              {t("home.heading")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600 sm:text-xl">
              {t("home.description")}
            </p>
          </motion.div>

          <motion.div
            aria-hidden="true"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="relative mx-auto grid h-72 w-full max-w-md place-items-center"
          >
            <div className="absolute h-64 w-64 rounded-full bg-brand-grey" />
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative h-56 w-28 rounded-[2.2rem] border-[6px] border-brand-black bg-white p-2 shadow-[0_24px_60px_rgba(16,16,16,.18)]"
            >
              <div className="mx-auto h-2 w-10 rounded-full bg-brand-black" />
              <div className="mt-5 h-36 rounded-2xl bg-brand-orange/10" />
              <div className="mx-auto mt-3 h-2 w-12 rounded-full bg-brand-yellow" />
            </motion.div>
            <div className="absolute right-2 top-10 h-16 w-16 rounded-2xl border-2 border-brand-orange rotate-12" />
            <div className="absolute bottom-8 left-3 h-12 w-12 rounded-full bg-brand-yellow" />
          </motion.div>
        </section>

        <section className="bg-brand-grey/60 py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
            {cards.map(({ icon: Icon, title, description }, index) => (
              <motion.article
                key={title}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="rounded-3xl border border-white bg-white p-7 shadow-[0_12px_40px_rgba(16,16,16,.06)]"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-orange text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-6 font-heading text-xl font-bold">{title}</h2>
                <p className="mt-2 text-zinc-600">{description}</p>
              </motion.article>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-brand-black text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-8 sm:px-6 lg:px-8">
          <BrandLogo className="[&_span:last-child]:text-brand-white" />
          <span className="text-sm text-zinc-300">© MobilFix Pro</span>
        </div>
      </footer>
    </div>
  );
}
