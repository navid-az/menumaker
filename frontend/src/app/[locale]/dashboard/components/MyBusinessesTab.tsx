"use client";

import React, { useState, useRef, useEffect } from "react";

import { usePathname, useRouter, useParams } from "next/navigation";

//components
import AnimateHeight from "react-animate-height";
import { Button } from "@/components/ui/button";

//hooks
import useClickOutside from "@/app/hooks/useClickOutside";

//SVGs
import { Building } from "./svg";
import { ArrowLeft } from "lucide-react";

//types
import { type Business } from "@/app/types/api/business";
import { _Translator } from "next-intl";

type MyBusinessesTabType = {
  position: string;
  businesses: Business[];
  isCollapsed: boolean;
  collapsePanel: () => void;
  t: _Translator<Record<string, any>, "dashboard.sidebar">
  //   venueType: "restaurant" | "cafe" | "buffet" | "food truck";
};

export default function MyBusinessesTab({
  position,
  businesses,
  isCollapsed,
  collapsePanel,
  t
}: MyBusinessesTabType) {
  const router = useRouter();
  const tab = useRef(null);
  const params = useParams<{ business_slug: string; branch_slug: string }>();
  const businessName = businesses.find(
    (business) => business.slug === params.business_slug
  )?.name;
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(businessName);

  const outsideClick = useClickOutside(tab);
  const pathname = usePathname();

  //collapse Tab on outside click
  useEffect(() => {
    if (outsideClick) {
      setIsOpen(false);
    }
  }, [outsideClick]);

  // Tab's opening/closing functionality
  const handleTab = () => {
    if (businesses.length > 1) {
      if (isCollapsed) {
        collapsePanel();
      }
      setIsOpen(!isOpen);
    }
  };

  // change path on business select
  const handleClick = (business: Business) => {
    const firstBranch = business.branches[0];

    if (!firstBranch) return;

    const pathSegments = pathname.split("/");

    // Replace the current branch slug
    pathSegments[2] = firstBranch.slug;

    const newPath = pathSegments.join("/");

    // Determine the tenant hostname
    const hostname = window.location.hostname;
    const isLocalhost = hostname.endsWith(".localhost");

    const businessHost = isLocalhost
      ? `${business.slug}.localhost`
      : `${business.slug}.menomaker.ir`;

    // Preserve protocol and port
    const newUrl = `${window.location.protocol}//${businessHost}${window.location.port ? `:${window.location.port}` : ""}${newPath}`;

    setName(business.name);
    window.location.assign(newUrl);
    setIsOpen(false);
  };

  return (
    <div
      ref={tab}
      className={`transition-height flex ${isCollapsed
        ? "h-auto rounded-xl"
        : "min-h-[84px] rounded-xl"
        } w-full select-none flex-col overflow-hidden border-4 border-sad-blue bg-soft-blue text-primary duration-300 ease-in-out`}
    >
      <Button
        onClick={handleTab}
        className="flex h-full cursor-pointer flex-col justify-between gap-2 bg-inherit p-2 text-primary"
      >
        <section
          className={`flex w-full items-center gap-2 ${isCollapsed ? "justify-center py-2" : "justify-between"
            }`}
        >
          <div className="flex items-center gap-2">
            <Building className="h-6 w-6"></Building>
            <p className={`text-xl ${isCollapsed ? "hidden" : "flex"}`}>
              مجموعه {name || businesses[0].name}
            </p>
          </div>
          <ArrowLeft
            className={` transition-all ${isCollapsed ? "hidden" : "flex"} ${!isOpen ? "rotate-180 rtl:rotate-0" : "rotate-270 rtl:-rotate-90"
              } ${businesses.length <= 1 ? "hidden" : "flex"}`}
          ></ArrowLeft>
        </section>
        <span
          className={`${isCollapsed ? "hidden" : "flex"
            } flex w-full items-center gap-2`}
        >
          <p>{t("business.roleLabel")}</p>
          <p className=" w-max rounded-full bg-yellow-400 px-3 py-1 text-xs text-yellow-900">
            {position}
          </p>
        </span>
      </Button>
      {/* businesses list */}
      {businesses.length > 1 ? (
        <AnimateHeight duration={300} height={isOpen ? "auto" : 0}>
          <section className="p-2">
            <div className="flex w-full flex-col gap-1 rounded-lg border border-primary/30 bg-sad-blue ">
              {businesses.map((business) => (
                <Button
                  key={business.id}
                  onClick={() => handleClick(business)}
                  className={`${(name || businesses[0].name) === business.name
                    ? "hidden"
                    : "flex"
                    } scale-pro justify-start gap-2 border border-sad-blue bg-sad-blue px-2 py-3 text-base font-normal text-primary transition-all duration-300 hover:scale-105 hover:border-primary hover:bg-white`}
                >
                  <Building className="h-6 w-6"></Building>
                  {business.name}
                </Button>
              ))}
            </div>
          </section>
        </AnimateHeight>
      ) : (
        ""
      )}
    </div>
  );
}
