import { bindings, defineConfig, exports, triggers } from "cf/config";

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
			// 声明生产默认值：启用 bindings.secret() 后，cf dev 仅允许 .dev.vars 覆盖已声明的 var/secret
			PULSE_DEV: bindings.text("0"),
			TICK_DEDUP_MS: bindings.text("45000"),
			// 生产必需 secret，部署时通过 inherit 绑定沿用线上既有值；可选通知 secret 仍由 keep_bindings 保留
			ADMIN_TOKEN: bindings.secret(),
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
