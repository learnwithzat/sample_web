/** @format */

import './globals.css';

export const metadata = {
	title: 'Student Manager',
	description: 'Next.js App',
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang='en'>
			<body>{children}</body>
		</html>
	);
}
