//components 
import { Button } from "@/components/ui/button";
import Link from "next/link";

//configs
import { APP_URL } from "@/lib/config"

//libraries
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations('404')
  return (
    <div className="mx-auto mt-64 flex h-full w-full flex-col items-center text-primary">
      <h2 className="text-9xl font-bold">{t("404")}</h2>
      <div className="flex flex-col items-center gap-4">
        <p className="text-2xl">{t("message")}</p>
        <Button asChild>
          <Link href={APP_URL}>{t("button")}</Link>
        </Button>
      </div>
    </div>
  );
}
