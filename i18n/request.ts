import { getRequestConfig } from "next-intl/server";

import { DEFAULT_LOCALE, resolveLocale } from "@/lib/i18n/config";
import { getServerLocale } from "@/lib/i18n/server-locale";

export default getRequestConfig(async () => {
  const locale = resolveLocale(await getServerLocale());

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    onError(error) {
      if (error.code === "MISSING_MESSAGE") return;
      console.error(error);
    },
    getMessageFallback({ namespace, key }) {
      return `${namespace ?? "common"}.${key}`;
    },
  };
});

export { DEFAULT_LOCALE };
