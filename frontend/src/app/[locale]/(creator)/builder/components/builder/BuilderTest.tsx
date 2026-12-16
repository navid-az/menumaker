"use client";

import React, { useMemo } from "react";

//components
import { Form } from "@/components/ui/form";
import { toast } from "sonner";
import {
  Slider,
  SliderBody,
  SliderFooter,
  SliderHeader,
} from "@/components/global/slider/Slider";
import { SliderNavigator } from "@/components/global/slider/SliderNavigator";
import SliderTitle from "@/components/global/slider/SliderTitle";
import { AssetGroupType } from "@/components/global/AssetPicker";
import MenuPreview from "../preview/MenuPreview";
import StyleStep from "./steps/StyleStep";
import ThemeStep from "./steps/ThemeStep";
import DetailStep from "./steps/DetailStep";
import MenuSectionStep from "./steps/MenuSectionStep";
import HomeFeatureStep from "./steps/HomeFeatureStep";
import MenuLayoutStep from "./steps/MenuLayoutStep";
import CategoryStyleStep from "./steps/CategoryStyleStep";
import ItemStyleStep from "./steps/ItemStyleStep";
import CartStyleStep from "./steps/CartStyleStep";
import HomeLayoutStep from "./steps/HomeLayoutStep";
import MenuFeatureStep from "./steps/MenuFeatureStep";

//hooks
import { useSlider } from "@/lib/stores";

//actions
import { createMenu, updateMenu } from "@/app/actions";

//libraries
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "motion/react";
import { useTranslations } from "next-intl";

//SVGs
import { Lightbulb } from "lucide-react";

//utils
import { generateTempId } from "@/lib/generateTempId";

//zod schemas
const AssetRefSchema = z.object({
  id: z.number(),
  url: z.string(),
});
const InstanceSchema = z
  .array(
    z
      .object({
        id: z.string(),
        name: z.string().optional(),
        asset: AssetRefSchema.optional(),
      })
      .refine((item) => item.name || item.asset, {
        message: "نام یا آیکون باید انتخاب شود.",
        path: ["name"],
      })
  )
  .optional();

const BusinessSchema = z.object({
  phone_numbers: InstanceSchema.optional(),
  social_links: InstanceSchema.optional(),
  // branches: z.array(z.string()),
});
const GlobalStylingSchema = z.object({
  style: z.enum(["default", "retro"]),
  color_palette: z
    .array(
      z
        .string()
        .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid hex color")
    )
    .default([]),
  border_radius: z.enum(["sm", "md", "lg", "full"]),
  click_animation_enabled: z.boolean().default(false),
  click_animation_type: z.array(z.enum(["ripple", "tactile"])).optional(),
  unit_display_type: z.enum([
    "default",
    "compact",
    "persian_abbr",
    "english_abbr",
  ]),
});
const FrontEndOnlySchema = z.object({
  suggested_palette_enabled: z.boolean().default(true),
  temp_id: z.string()
});
export const BuilderSchema = z.object({
  //home page
  home_images: z.array(z.object({
    id: z.number(),
    url: z.string(),
    media_type: z.literal("image").default('image'),
    collection: z.literal('menu_welcome').default('menu_welcome'),
    order: z.number().default(0),
  })).optional(),
  home_title: z.string().optional(),
  home_subtitle: z.string().optional(),
  welcome_page_layout: z.enum(["single", "couple", "none"]),
  menu_sections: InstanceSchema,

  show_social_links: z.boolean().default(false),
  show_phone_numbers: z.boolean().default(false),
  show_branches: z.boolean().default(false),

  //items page
  items_page_layout: z.enum(["horizontal", "vertical"]),
  // categories_display_type: z.enum(["slider", "circular"]),
  items_display_type: z.enum(["half-image-stacked", "full-bleed-overlay"]),
  cart_btn_display_type: z.enum(["default", "compact"]),
  call_waiter_enabled: z.boolean().default(false),
  searchbar_enabled: z.boolean().default(false),

  business: BusinessSchema, // Nested Business schema
  global_styling: GlobalStylingSchema, // Nested Global Styling schema
  frontend_only: FrontEndOnlySchema, // should not be included in the final data
});

//types
export type BuilderFormType = z.infer<typeof BuilderSchema>;
export type GlobalStylingType = z.infer<typeof GlobalStylingSchema>;
export type keyOfBuilderSchemaType = keyof BuilderFormType;
export type keyOfGlobalStylingSchemaType = keyof GlobalStylingType;

export default function BuilderTest({
  ref,
  defaultValues,
  businessSlug,
  assetGroups,
  onSuccess,
}: {
  ref?: React.RefObject<HTMLFormElement | null>;
  defaultValues?: BuilderFormType;
  businessSlug: string;
  assetGroups: AssetGroupType[];
  onSuccess?: () => void;
}) {
  const form = useForm<BuilderFormType>({
    resolver: zodResolver(BuilderSchema),
    defaultValues: defaultValues
      ? defaultValues
      : {
        business: { social_links: [], phone_numbers: [] },
        global_styling: {
          style: "default",
          color_palette: ["#F8F8F8", "#0F0000"],
          border_radius: "full",
          unit_display_type: "default",
          click_animation_type: [],
          click_animation_enabled: false,
        },
        welcome_page_layout: 'none',
        items_page_layout: "horizontal",
        items_display_type: 'full-bleed-overlay',
        cart_btn_display_type: "default",
        menu_sections: [],
        home_title: "",
        home_subtitle: "",
        home_images: [],
        frontend_only: { suggested_palette_enabled: true, temp_id: generateTempId() }
      },
  });


  const t = useTranslations("builder");

  const sections = [
    {
      id: "customization",
      title: t("builder.sections.customization.title"),
      steps: [
        {
          id: "style",
          subtitle: t("builder.sections.customization.steps.style.subtitle"),
          component: <StyleStep stepId={"style"} />,
          show: true,
        },
        {
          id: "theme",
          subtitle: t("builder.sections.customization.steps.theme.subtitle"),
          component: (
            <ThemeStep
              globalStyle={form.watch("global_styling.style")}
              stepId={"theme"}
            />
          ),
          show: true,
        },
        {
          id: "detail",
          subtitle: t("builder.sections.customization.steps.detail.subtitle"),
          component: <DetailStep stepId={"detail"} />,
          show: true,
        },
      ],
    },
    {
      id: "welcomePage",
      title: t("builder.sections.welcomePage.title"),
      steps: [
        {
          id: "menuSection",
          subtitle: t("builder.sections.welcomePage.steps.menuSection.subtitle"),
          component: (
            <MenuSectionStep stepId={"menuSection"} assetGroups={assetGroups} />
          ),
          show: true,
        },
        {
          id: "homeLayout",
          subtitle: t("builder.sections.welcomePage.steps.homeLayout.subtitle"),
          component: (
            <HomeLayoutStep stepId={"homeLayout"} assetGroups={assetGroups} />
          ),
          show:
            form.watch("welcome_page_layout") === "single" ||
            form.watch("welcome_page_layout") === "couple",
        },
        {
          id: "homeFeatures",
          subtitle: t("builder.sections.welcomePage.steps.homeFeatures.subtitle"),
          component: (
            <HomeFeatureStep
              stepId={"homeFeatures"}
              assetGroups={assetGroups}
            />
          ),
          show:
            form.watch("welcome_page_layout") === "single" ||
            form.watch("welcome_page_layout") === "couple",
        },
      ],
    },
    {
      id: "itemsPage",
      title: t("builder.sections.itemsPage.title"),
      steps: [
        {
          id: "menuLayout",
          subtitle: t("builder.sections.itemsPage.steps.menuLayout.subtitle"),
          component: <MenuLayoutStep stepId={"menuLayout"} />,
          show: true,
        },
        // {
        //   id: "categoryStyle",
        //   subtitle: t("builder.sections.itemsPage.steps.categoryStyle.subtitle"),
        //   component: <CategoryStyleStep stepId={"categoryStyle"} />,
        //   show: true,
        // },
        {
          id: "itemStyle",
          subtitle: t("builder.sections.itemsPage.steps.itemStyle.subtitle"),
          component: <ItemStyleStep stepId={"itemStyle"} />,
          show: true,
        },
        {
          id: "cartStyle",
          subtitle: t("builder.sections.itemsPage.steps.cartStyle.subtitle"),
          component: <CartStyleStep stepId={"cartStyle"} />,
          show: true,
        },
        {
          id: "menuFeatures",
          subtitle: t("builder.sections.itemsPage.steps.menuFeatures.subtitle"),
          component: <MenuFeatureStep stepId={"menuFeatures"} />,
          show: true,
        },
      ],
    },
  ];

  // Filter out sections and steps that are not shown based on the form state
  const validSections = useMemo(() => {
    return sections
      .map((section) => ({
        ...section,
        steps: section.steps.filter((step) => step.show),
      }))
      .filter((section) => section.steps.length > 0);
  }, [form.watch()]);

  const { sectionIndex, stepIndex, direction } = useSlider();

  const activeSection = validSections[sectionIndex];
  const activeStep = activeSection.steps[stepIndex];

  async function onSubmit(values: BuilderFormType) {
    console.log("values:", values);

    const {
      frontend_only, // opt out
      business,
      global_styling,
      home_images,
      ...menuData
    } = values;

    //destructure color_palette array of hex codes
    const [primary_color, secondary_color, tertiary_color, bg_color] =
      global_styling.color_palette;

    // Create the cleaned-up global_styling object
    const { color_palette, ...restStyling } = global_styling;

    const data = {
      ...menuData,
      global_styling: {
        ...restStyling,
        primary_color,
        secondary_color,
        tertiary_color,
        bg_color,
      },
      temp_id: values.frontend_only.temp_id
    };
    console.log(data);

    //call server action
    if (businessSlug) {
      if (defaultValues) {
        // update menu
        const res = await updateMenu(businessSlug, data);
        if (res.success) {
          toast.success(t('builder.toasts.menuUpdated'));
          if (onSuccess) {
            onSuccess();
          }
        } else {
          toast.error(res.error);
        }
      } else {
        // create menu
        const res = await createMenu(businessSlug, data);
        if (res.success) {
          toast.success(t('builder.toasts.menuCreated'));
          if (onSuccess) {
            onSuccess();
          }
        } else {
          toast.error(res.error);
        }
      }
    }
  }

  const onInvalid = (errors: any) => {
    console.log("invalid:", errors);

    // Check and set default values for radio groups if not selected
    // form.setValue("welcome_page_layout", "couple");
    // form.setValue("categories_display_type", "circular");
    // form.setValue("items_page_layout", "horizontal");
    // form.setValue("global_styling.border_radius", "full");

    // Programmatically submit the form after setting default values
    // if (ref.current) {
    //   ref.current.dispatchEvent(
    //     new Event("submit", { cancelable: true, bubbles: true })
    //   );
    // }
  };

  // Animation variants for the step transitions
  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 200 : -200,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -200 : 200,
      opacity: 0,
    }),
  };

  return (
    <Form {...form}>
      <div className="flex rtl:flex-row-reverse px-4 sm:px-12 md:px-16 lg:px-24 mx-auto gap-24 lg:gap-20 2xl:gap-40 xl:gap-30 h-full w-full justify-center">
        {/* live menu preview */}
        <div className="flex relative  p-0 py-0 gap-0 w-max flex-col h-screen justify-center items-center">
          <MenuPreview></MenuPreview>
          <div className="rounded-md px-3 absolute -left-24 bottom-30 -rotate-90 py-2 text-xs font-medium text-zinc-400 flex gap-2">
            <Lightbulb className="size-3.5" />
            <span>{t("builder.preview.tip")}</span>
          </div>
        </div>
        <form
          name="builder-form"
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          ref={ref}
          className="max-w-lg w-full flex items-center"
        >
          <Slider validSections={validSections}>
            <SliderHeader>
              <SliderTitle></SliderTitle>
            </SliderHeader>
            <SliderBody>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeStep.id}
                  variants={variants}
                  custom={direction}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.2 }}
                  className="absolute w-full"
                >
                  {activeStep.component}
                </motion.div>
              </AnimatePresence>
            </SliderBody>
            <SliderFooter>
              <SliderNavigator validSections={validSections}></SliderNavigator>
            </SliderFooter>
          </Slider>
        </form>

      </div>
    </Form>
  );
}
