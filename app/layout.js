export const metadata = {
  title: "Hello Sstone",
  description: "Simple Next.js + Spring Boot demo",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
