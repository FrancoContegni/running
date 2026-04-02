// Root layout - serves as passthrough for [locale] segment
// The actual HTML document is rendered in src/app/[locale]/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
