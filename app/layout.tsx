import "./style.css";
import { Showcase } from "./Showcase";
export const metadata = {
  title: "ClauseBridge · Zero to Launch winner",
  description:
    "Turn a solicitation into an evidence-linked, review-ready proposal.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Showcase>{children}</Showcase>
      </body>
    </html>
  );
}
