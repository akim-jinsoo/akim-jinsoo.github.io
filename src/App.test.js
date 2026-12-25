import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

beforeEach(() => {
	window.scrollTo = jest.fn();
	window.open = jest.fn();
	global.fetch = jest.fn(() => Promise.resolve({ ok: true, text: () => Promise.resolve("") }));
	window.IntersectionObserver = class {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
});

test.each([
	["aristo", "https://aristohand.github.io/"],
	["plato", "https://platohand.github.io/"],
])("%s project opens its paper website", async (slug, site) => {
	render(
		<MemoryRouter initialEntries={[`/project/${slug}`]}>
			<App />
		</MemoryRouter>
	);

	expect(await screen.findByRole("link", { name: site })).toHaveAttribute("href", site);
	expect(window.open).toHaveBeenCalledWith(site, "_blank", expect.any(String));
});
