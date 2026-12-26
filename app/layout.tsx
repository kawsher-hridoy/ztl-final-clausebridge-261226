import "./style.css";
export const metadata = {
  title: "ClauseBridge · Proposal workspace",
  description:
    "Turn a solicitation into an evidence-linked, review-ready proposal.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
