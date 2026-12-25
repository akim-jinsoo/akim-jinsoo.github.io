import fs from "fs";
import path from "path";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

const PUBLIC = path.join(__dirname, "../public");

beforeEach(() => {
	window.scrollTo = jest.fn();
	window.open = jest.fn();
	window.IntersectionObserver = class {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
});

test.each([
	["aristo", "ARISTO Hand", "https://aristohand.github.io/"],
	["plato", "PLATO Hand", "https://platohand.github.io/"],
])("%s page shows its content instead of redirecting", async (slug, title, site) => {
	const text = fs.readFileSync(path.join(__dirname, `projects/${slug}.txt`), "utf8");
	global.fetch = jest.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve(text) }));

	const { container } = render(
		<MemoryRouter initialEntries={[`/project/${slug}`]}>
			<App />
		</MemoryRouter>
	);

	expect(await screen.findByRole("heading", { name: "What I Did" })).toBeInTheDocument();
	expect(container.querySelector(".projects-title")).toHaveTextContent(title);
	expect(container.querySelector(`.markup-link[href="${site}"]`)).toBeInTheDocument();
	expect(window.open).not.toHaveBeenCalled();

	const figures = [...container.querySelectorAll("img.markup-image")];
	expect(figures.length).toBeGreaterThan(3);
	figures.forEach((img) => {
		expect(img.alt).not.toBe("");
		expect(fs.existsSync(path.join(PUBLIC, img.getAttribute("src")))).toBe(true);
	});
});
