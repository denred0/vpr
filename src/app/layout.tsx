import type { Metadata } from "next";
import { Golos_Text, Podkova } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteFrame";
import { countNewFeedback } from "@/server/feedback";
import { currentStudent } from "@/server/student";
import "./globals.css";

const text = Golos_Text({ variable: "--font-text", subsets: ["cyrillic", "latin"] });
const display = Podkova({ variable: "--font-display", subsets: ["cyrillic", "latin"] });

export const metadata: Metadata = {
  title: { default: "Галочка: подготовка к ВПР", template: "%s | Галочка" },
  description: "Варианты ВПР для 4 класса с проверкой и объяснениями.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const student = await currentStudent();
  return (
    // При переходе на другую страницу сразу показываем её начало, без плавной прокрутки.
    <html lang="ru" data-scroll-behavior="smooth" className={`${text.variable} ${display.variable}`}>
      <body>
        <SiteHeader login={student?.login} admin={student?.admin} fresh={student?.admin ? countNewFeedback() : 0} />
        <main>{children}</main>
        <SiteFooter guest={!student} />
      </body>
    </html>
  );
}
