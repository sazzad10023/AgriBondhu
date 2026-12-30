import "./globals.css";
export const metadata = { title: "AgriBondhu — Rice Leaf Disease Detection", description: "Upload a rice leaf photo and detect disease with AI (EfficientNetB3, 91.1% test accuracy)." };
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
