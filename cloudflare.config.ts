import { bindings, defineConfig, exports, triggers } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .dev.vars.example. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "pulse",
		compatibilityDate: "2026-06-01",
		entrypoint: "src/index.js",
		observability: {
			enabled: true,
		},
		domains: [
			"pulse.namooca.com",
		],
		triggers: [
			triggers.scheduled({
				schedule: "* * * * *",
			}),
		],
		env: {
			PUBLIC_URL: bindings.text("https://pulse.namooca.com"),
			CORE: bindings.durableObject({
				/**
				 * cf migrate: `CORE` binds to `PulseCore`, which this Worker exports. Use `exports.PulseCore` from `cloudflare:workers` (or `ctx.exports.PulseCore`) instead: it's typed, and in a Preview it stays inside the Preview. Then remove `CORE` from `worker.env`.
				 * @see https://developers.cloudflare.com/workers/runtime-apis/context/#exports
				 */
				worker: "pulse",
				exportName: "PulseCore",
			}),
		},
		exports: {
			PulseCore: exports.durableObject({
				storage: "sqlite",
			}),
		},
	},
});
