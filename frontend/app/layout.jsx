import "../src/styles.css";

export const metadata = {
  title: "Steadfast | Certificate Verification",
  description:
    "Verify the authenticity of certificates issued by Steadfast English Spoken Coaching.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
