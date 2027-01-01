globalThis.__nitro_main__ = import.meta.url;
import { t as HookableCore } from "./_libs/hookable.mjs";
import { i as HTTPError, n as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { r as FastResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
// #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
// #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"5b4d-0W8o2SaklLtEh+a9UU5ZxetOYQs\"",
		"mtime": "2027-01-01T17:12:14.225Z",
		"size": 23373,
		"path": "../public/favicon.ico"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2027-01-01T17:12:14.225Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/assets/BatchHistory-DLuRd7z1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f90-HyI2N5st4cLY/YJ7n9mVGMUPLEA\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 28560,
		"path": "../public/assets/BatchHistory-DLuRd7z1.js"
	},
	"/assets/Combination-C7vdoFkN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6bd7-mkIfpzR7MxwL67fYxSLwFUii8lg\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 27607,
		"path": "../public/assets/Combination-C7vdoFkN.js"
	},
	"/placeholder.svg": {
		"type": "image/svg+xml",
		"etag": "\"6fd1-qWQOhyJn/rRMFfFPaVsAALDm3NY\"",
		"mtime": "2027-01-01T17:12:14.225Z",
		"size": 28625,
		"path": "../public/placeholder.svg"
	},
	"/assets/DailyClaim-CyrZVD38.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a200-f6wENxcySJOBKHW3yK7bC2rEgQU\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 238080,
		"path": "../public/assets/DailyClaim-CyrZVD38.js"
	},
	"/assets/Farmer-ClHR60TU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c5ab-F67TkF4TgCsAm2yUUsfrr9BA1iI\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 50603,
		"path": "../public/assets/Farmer-ClHR60TU.js"
	},
	"/assets/_._lovable.oauth.consent-DGLBzujy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"365-WIk0c5MNSDk5Smp8bLXtEUCrOd0\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 869,
		"path": "../public/assets/_._lovable.oauth.consent-DGLBzujy.js"
	},
	"/assets/GasResultLists-BLkWy-Ag.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e72-R74VavlHG+xq5cYYn2ty24Y8aqE\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 20082,
		"path": "../public/assets/GasResultLists-BLkWy-Ag.js"
	},
	"/assets/_._lovable.oauth.consent-Dum-4WuW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ee8-0/6wrqprRyfpxnJQ1ww4RBuxkaE\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 3816,
		"path": "../public/assets/_._lovable.oauth.consent-Dum-4WuW.js"
	},
	"/assets/about-D17Ba_c3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dd2-/AmrPd+yZRu3LSIDbPEvtuCYrhs\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 3538,
		"path": "../public/assets/about-D17Ba_c3.js"
	},
	"/assets/account-BWnVvibP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4964-YdQ/Kbk0Uj/4RqGWhY0EG081rR4\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 18788,
		"path": "../public/assets/account-BWnVvibP.js"
	},
	"/assets/anamultools-B5yXi2KC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-PLotkKH0ljqbpjiwUXWJwCEESAg\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 202,
		"path": "../public/assets/anamultools-B5yXi2KC.js"
	},
	"/assets/araf-CZWRf2v-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"690-2CIKa2Y4dUfBdW17o9XfMH/U2GU\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 1680,
		"path": "../public/assets/araf-CZWRf2v-.js"
	},
	"/assets/arrow-down-to-line-BybAvsu9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-vLItZvqrOmb3GgTGFjr9+4Vfjhg\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 483,
		"path": "../public/assets/arrow-down-to-line-BybAvsu9.js"
	},
	"/assets/arrow-left-DJYOpXU8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"194-zJTrPT4l94qTv+JT2nJ3KMjHBsQ\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 404,
		"path": "../public/assets/arrow-left-DJYOpXU8.js"
	},
	"/assets/arrow-right-xONJDRhW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-hqmhsxFbV3i9D9m2wVNHY81eaeU\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 406,
		"path": "../public/assets/arrow-right-xONJDRhW.js"
	},
	"/assets/GasLoader-qAgeJ9NN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a88-ynQorwG1osiZ/Mjg3rWj1dfVCEQ\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 88712,
		"path": "../public/assets/GasLoader-qAgeJ9NN.js"
	},
	"/assets/admin-Dkib23yy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ab38-8zl6pIyDg6EjVPdie8rkp5D+S98\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 43832,
		"path": "../public/assets/admin-Dkib23yy.js"
	},
	"/assets/batch-history-C48a0Jwn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c5-8vy8S3/SD1xIbqOrYk7tgdPEiQ8\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 197,
		"path": "../public/assets/batch-history-C48a0Jwn.js"
	},
	"/assets/badge-BQemy9qM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b08-Zj8krsP9hANlQ8nSkGwmJ/trz5E\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 2824,
		"path": "../public/assets/badge-BQemy9qM.js"
	},
	"/assets/batch-history-BfSCaWAw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bf-HyGDQGdYJWOkhRNmFo9uev/Gqx8\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 191,
		"path": "../public/assets/batch-history-BfSCaWAw.js"
	},
	"/assets/auth-DApM3dit.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2385-0lXFW988A5pe+RrcYoll5qH/GIk\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 9093,
		"path": "../public/assets/auth-DApM3dit.js"
	},
	"/assets/batch-history-tool-sLQCOOgQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-Mf3rcKUZkv3Ao+mpv119mt/I2fQ\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 196,
		"path": "../public/assets/batch-history-tool-sLQCOOgQ.js"
	},
	"/assets/SecretTools-D_NUu02U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"98-7P4/bNNsb9jEIURgFEqoI1JufYI\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 152,
		"path": "../public/assets/SecretTools-D_NUu02U.js"
	},
	"/assets/button-U-eBLtZr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b0-syq+iAcstxfl1/DmHuAq198azaw\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 1968,
		"path": "../public/assets/button-U-eBLtZr.js"
	},
	"/assets/calendar-C2DAzdFj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"222-8jK7PGkN56Ehqio9MGgIOB3gVps\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 546,
		"path": "../public/assets/calendar-C2DAzdFj.js"
	},
	"/assets/check-BBBNFnqj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-ritCY2fjiRsmhjTcdUT4LmnHido\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 346,
		"path": "../public/assets/check-BBBNFnqj.js"
	},
	"/assets/chevron-left-DSY_WBHk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16c-6T/H7epXmrj2fpPRF+4dt/iM73I\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 364,
		"path": "../public/assets/chevron-left-DSY_WBHk.js"
	},
	"/assets/chevron-right-DZSAi8Lb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16e-/Gw9JTWsLvEcIpMN76EOr9Nb06M\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 366,
		"path": "../public/assets/chevron-right-DZSAi8Lb.js"
	},
	"/assets/circle-check-BU_6OXm1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ab-g6i9dnmBmPnA3da4mjZxOV7zNMM\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 427,
		"path": "../public/assets/circle-check-BU_6OXm1.js"
	},
	"/assets/chevron-down-BwWK5QCD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16a-vt1aEA7wukJ0CQ/IPkKDTBu0C2Q\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 362,
		"path": "../public/assets/chevron-down-BwWK5QCD.js"
	},
	"/assets/claim-DJg4fh26.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10dc5-wVkvtD0szf1MhECNwmtfUF3n5wk\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 69061,
		"path": "../public/assets/claim-DJg4fh26.js"
	},
	"/assets/clock-C-ykY3K6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-FpWEwrs63ad7Vt/c9deGFHBGXkM\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 406,
		"path": "../public/assets/clock-C-ykY3K6.js"
	},
	"/assets/claim-history-BeWJm6k1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3edf-l8NpjO1ZrNQdEalgTY5JCffAUgA\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 16095,
		"path": "../public/assets/claim-history-BeWJm6k1.js"
	},
	"/assets/copy-Bk36kPXU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e0-4eMQPuOOwi/NdLWeZ5kpr5caGAc\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 480,
		"path": "../public/assets/copy-Bk36kPXU.js"
	},
	"/assets/coins-1H8TCQJI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"230-coTb69KVDVH2wab8vurVtXLDxPM\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 560,
		"path": "../public/assets/coins-1H8TCQJI.js"
	},
	"/assets/dist-8rpeog64.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"478-lr1QR1IyvB5fF370Mj0yHazHJXc\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 1144,
		"path": "../public/assets/dist-8rpeog64.js"
	},
	"/assets/daily-claim-qNTnMws0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b7-/Tbu5S+D2nVxKYwkIWXIuXo5C/c\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 183,
		"path": "../public/assets/daily-claim-qNTnMws0.js"
	},
	"/assets/dist-BfbJwY0M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f6-D0vFGz6E0yZkDCwSQnUA7NTBml4\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 1014,
		"path": "../public/assets/dist-BfbJwY0M.js"
	},
	"/assets/external-link-DB5HTp7w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"207-vvTiwxkh1UG1XcDQFeMX7N7ulbk\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 519,
		"path": "../public/assets/external-link-DB5HTp7w.js"
	},
	"/assets/dist-Dwvv3KOU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e7-WfeWoRgLpKWBgVDWw6rPUAnUMcw\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 743,
		"path": "../public/assets/dist-Dwvv3KOU.js"
	},
	"/assets/eye-Dkl_XgoA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"45c-RPJd2d3ZtT1uXMbM2V1MEI0j/qE\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 1116,
		"path": "../public/assets/eye-Dkl_XgoA.js"
	},
	"/assets/fuel-BUNO0iVe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"249-CsUH++XBHGpW179phTAo4ocrDkk\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 585,
		"path": "../public/assets/fuel-BUNO0iVe.js"
	},
	"/assets/farmer-D1ucPYBc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a6-S3QQnV42xdMhwi717qtqChg1Xbw\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 166,
		"path": "../public/assets/farmer-D1ucPYBc.js"
	},
	"/assets/gas-loader-DBhD2ojf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-hTaSRjTRsva5Ochr0j/yMV+m/VU\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 185,
		"path": "../public/assets/gas-loader-DBhD2ojf.js"
	},
	"/assets/dist-KtHhBHCz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3724-Z5YLUOVN5pAb9agMPGGUEH1pT/o\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 14116,
		"path": "../public/assets/dist-KtHhBHCz.js"
	},
	"/assets/gas-loader-tool-C6QWWiQV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-F0IC6e1x38BjexmK5t5875iMTM0\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 184,
		"path": "../public/assets/gas-loader-tool-C6QWWiQV.js"
	},
	"/assets/gas-loader-wHyM4w2U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b3-s4ZY4//CzGanAOguHbvlHStv3pk\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 179,
		"path": "../public/assets/gas-loader-wHyM4w2U.js"
	},
	"/assets/circle-x-DHxK8piP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-VDkBQoG7xqo3vD/2u2PqfnbQq4E\"",
		"mtime": "2027-01-01T17:12:12.780Z",
		"size": 473,
		"path": "../public/assets/circle-x-DHxK8piP.js"
	},
	"/assets/gd-collect-CwHjEd2d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4871-fFrjDMtPftdquyNCR7mgUUKF27A\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 18545,
		"path": "../public/assets/gd-collect-CwHjEd2d.js"
	},
	"/assets/history-CiX5g-9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ef-18XZxAr3by7UoqqQ3MjkaSO/aLM\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 495,
		"path": "../public/assets/history-CiX5g-9T.js"
	},
	"/assets/input-DtMsnr_j.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3aa-9325v+nc46heJ6bBcbWlb4izSeY\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 938,
		"path": "../public/assets/input-DtMsnr_j.js"
	},
	"/assets/log-in-CyBVBYNa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e5-Nl1Ypz1z9KBT+8JdJYAKgfOh4z8\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 485,
		"path": "../public/assets/log-in-CyBVBYNa.js"
	},
	"/assets/logo-BLdYa5Dl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"65-PBrUe1MsYhEdssIMJizF8PC9jGc\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 101,
		"path": "../public/assets/logo-BLdYa5Dl.js"
	},
	"/assets/math-DSMGu0FS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"239-N4noHLXa/k8LjMy04er3aTpIbZA\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 569,
		"path": "../public/assets/math-DSMGu0FS.js"
	},
	"/assets/power-off-Uz4ClVOe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"228-TWyhMd2nYJx8l8JxIiyyMnFIN3I\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 552,
		"path": "../public/assets/power-off-Uz4ClVOe.js"
	},
	"/assets/privacy-CI2f4R1o.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12f3-7h0Z/pktKLetfpG6xwdWAeNNxWs\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 4851,
		"path": "../public/assets/privacy-CI2f4R1o.js"
	},
	"/assets/logo-DpoP9iKa.png": {
		"type": "image/png",
		"etag": "\"3eb15-QzpGHD+z16BhLfVgVaRkyOZlfIw\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 256789,
		"path": "../public/assets/logo-DpoP9iKa.png"
	},
	"/assets/progress-DH5vRdhc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"161f-LaAZo/bxLbc4Xxlh6NAq3HDS8Hk\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 5663,
		"path": "../public/assets/progress-DH5vRdhc.js"
	},
	"/assets/rolldown-runtime-nwr4M8im.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5e2-+Z8Hg8Lse+BjsiYxM0ipxH8qndY\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 1506,
		"path": "../public/assets/rolldown-runtime-nwr4M8im.js"
	},
	"/assets/refresh-cw-NBE24cQV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"254-JHK2g4PyW61VtlIsg0HFWpkiLkI\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 596,
		"path": "../public/assets/refresh-cw-NBE24cQV.js"
	},
	"/assets/search-XIGRystt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19d-+CCTLW8S1KDKu3EX4ukKLF5UTWg\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 413,
		"path": "../public/assets/search-XIGRystt.js"
	},
	"/assets/routes-B3LOBB9M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d02-wfQc1IzGUNaKRLYVtVjaexfPMi8\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 40194,
		"path": "../public/assets/routes-B3LOBB9M.js"
	},
	"/assets/secret-B-VEmYej.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"914d-y+1f9WBGfFFi7Q9orIq3uhucA/g\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 37197,
		"path": "../public/assets/secret-B-VEmYej.js"
	},
	"/assets/sparkles-CvipCPVy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"307-gosa6YsUzLVaW1sycWPhcSP6hjg\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 775,
		"path": "../public/assets/sparkles-CvipCPVy.js"
	},
	"/assets/shield-check-B8_Wvlfa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"233-tLw//0Hrz+EM0Rq8Pf7g/n5jJQ4\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 563,
		"path": "../public/assets/shield-check-B8_Wvlfa.js"
	},
	"/assets/square-BeZGuWba.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17f-jN9km6INGqi84kLzwvqEYjDKQ94\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 383,
		"path": "../public/assets/square-BeZGuWba.js"
	},
	"/assets/select-CBmx9xMP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11684-aGBGIrjbsq0OcodT+VXQRRxahXk\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 71300,
		"path": "../public/assets/select-CBmx9xMP.js"
	},
	"/assets/key-C2wq7-bO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20a-RXuO1022mZJePJbcJ7V8PpLSMYU\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 522,
		"path": "../public/assets/key-C2wq7-bO.js"
	},
	"/assets/play-Cdhdj5ID.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19a-UJgE84wazDK7wzRE4VCJ1LYXPxo\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 410,
		"path": "../public/assets/play-Cdhdj5ID.js"
	},
	"/assets/loader-circle-BewCCvND.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17c-KM0ds+SrBVOm83E1r19TlJIiiyc\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 380,
		"path": "../public/assets/loader-circle-BewCCvND.js"
	},
	"/assets/plus-BtFdOF_n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79d9-K4sBlD8YcH0wpq81jOEh+6Az3rw\"",
		"mtime": "2027-01-01T17:12:12.781Z",
		"size": 31193,
		"path": "../public/assets/plus-BtFdOF_n.js"
	},
	"/assets/styles-CEAStO6x.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"26218-DLPtxo+jFJWDnvlgdnGr1hVz/84\"",
		"mtime": "2027-01-01T17:12:12.783Z",
		"size": 156184,
		"path": "../public/assets/styles-CEAStO6x.css"
	},
	"/assets/tabs-DrBbB9w1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f04-voOvnuFwa5gaMMgcq4Q8pxiQqPQ\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 16132,
		"path": "../public/assets/tabs-DrBbB9w1.js"
	},
	"/assets/terms-DYMVpOuK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10d1-lrX3qaKnYiFudjXFYxRyBsgBFCg\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 4305,
		"path": "../public/assets/terms-DYMVpOuK.js"
	},
	"/assets/units-CV3HDCN6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"457e-RDZcQx0ZxyMVWmZ3B9MCCkV6TpE\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 17790,
		"path": "../public/assets/units-CV3HDCN6.js"
	},
	"/assets/user-DsXRb9H2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1af-2wFJa9w4hGWkCQfTHv/Cu1oqOpM\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 431,
		"path": "../public/assets/user-DsXRb9H2.js"
	},
	"/assets/triangle-alert-s73QZ-ng.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"217-84WaAlTDCec6Lmln1HCFF4XWals\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 535,
		"path": "../public/assets/triangle-alert-s73QZ-ng.js"
	},
	"/assets/wallet-DRytftrH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"207-XRaB72Hc6qX+lZL1RDhWvk+xqrU\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 519,
		"path": "../public/assets/wallet-DRytftrH.js"
	},
	"/assets/textarea-CM12DMa_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"354-iVkfoPg2lltuhMXxlmQhIUQn/2M\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 852,
		"path": "../public/assets/textarea-CM12DMa_.js"
	},
	"/assets/x-7k9m2p-tools-C1_7bXTg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cd-4OQe37WAXPNRjP3IwTGS0o3/s2Q\"",
		"mtime": "2027-01-01T17:12:12.783Z",
		"size": 205,
		"path": "../public/assets/x-7k9m2p-tools-C1_7bXTg.js"
	},
	"/assets/wallet-CN4c5qEN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48382-C7zLUdyo0eXUHKBDtkrK9V3dxFg\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 295810,
		"path": "../public/assets/wallet-CN4c5qEN.js"
	},
	"/operators/bk.png": {
		"type": "image/png",
		"etag": "\"64c0-EnW4TKfBh10aV4WYpyo0U35vDEM\"",
		"mtime": "2027-01-01T17:12:14.222Z",
		"size": 25792,
		"path": "../public/operators/bk.png"
	},
	"/operators/bl.png": {
		"type": "image/png",
		"etag": "\"5af7-pfclzGQHXNmvRcEoF/YHmlGH6Zw\"",
		"mtime": "2027-01-01T17:12:14.222Z",
		"size": 23287,
		"path": "../public/operators/bl.png"
	},
	"/operators/sk.png": {
		"type": "image/png",
		"etag": "\"1d7f-sV9CggnDPYQQX0n0HIrq00F92KA\"",
		"mtime": "2027-01-01T17:12:14.224Z",
		"size": 7551,
		"path": "../public/operators/sk.png"
	},
	"/operators/tl.png": {
		"type": "image/png",
		"etag": "\"6b3c-QDKe+jXyyAsjp3SUwDcorOwyJVU\"",
		"mtime": "2027-01-01T17:12:14.223Z",
		"size": 27452,
		"path": "../public/operators/tl.png"
	},
	"/operators/gp.png": {
		"type": "image/png",
		"etag": "\"13c55-6ulAULHXs8ixmOSZElqAPRwd864\"",
		"mtime": "2027-01-01T17:12:14.222Z",
		"size": 80981,
		"path": "../public/operators/gp.png"
	},
	"/operators/rb.png": {
		"type": "image/png",
		"etag": "\"ef1b-JJzDhhj5zn39y4F9oM0I0BGwIFc\"",
		"mtime": "2027-01-01T17:12:14.223Z",
		"size": 61211,
		"path": "../public/operators/rb.png"
	},
	"/assets/aistudio/Screenshot_20261226-014617_Chrome_6f838bc8.png": {
		"type": "image/png",
		"etag": "\"3638e-d5/LicMb6A/WU2Hb0HpppZYGb1c\"",
		"mtime": "2027-01-01T17:12:14.222Z",
		"size": 222094,
		"path": "../public/assets/aistudio/Screenshot_20261226-014617_Chrome_6f838bc8.png"
	},
	"/assets/trash-2-wj_bB97U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"262-omIMzbFtza0Ec2M8W48h1PkPwNI\"",
		"mtime": "2027-01-01T17:12:12.782Z",
		"size": 610,
		"path": "../public/assets/trash-2-wj_bB97U.js"
	},
	"/assets/aistudio/Screenshot_20261226-014754_Chrome_99c2fc7a.png": {
		"type": "image/png",
		"etag": "\"38fc9-34Wopaq6zMrA4i3+atvJT0o+EgM\"",
		"mtime": "2027-01-01T17:12:14.223Z",
		"size": 233417,
		"path": "../public/assets/aistudio/Screenshot_20261226-014754_Chrome_99c2fc7a.png"
	},
	"/operators/ar.png": {
		"type": "image/png",
		"etag": "\"d7f5-XPKRfbMnTRcMMwLi9Q1Cqs2AdnM\"",
		"mtime": "2027-01-01T17:12:14.221Z",
		"size": 55285,
		"path": "../public/operators/ar.png"
	},
	"/assets/aistudio/Screenshot_20261230-013134_Chrome_3d32ee6b.png": {
		"type": "image/png",
		"etag": "\"295be-71SCij+SxBGn1igAK8SIk5iAn7M\"",
		"mtime": "2027-01-01T17:12:14.224Z",
		"size": 169406,
		"path": "../public/assets/aistudio/Screenshot_20261230-013134_Chrome_3d32ee6b.png"
	},
	"/assets/aistudio/Screenshot_20261226-014954_Chrome_4c65effb.png": {
		"type": "image/png",
		"etag": "\"9d4dd-G42ahmkUniAdYGeDoHpjz97lILY\"",
		"mtime": "2027-01-01T17:12:14.223Z",
		"size": 644317,
		"path": "../public/assets/aistudio/Screenshot_20261226-014954_Chrome_4c65effb.png"
	},
	"/assets/aistudio/Screenshot_20261226-015623_Chrome_4d183fac.png": {
		"type": "image/png",
		"etag": "\"9e5bd-WOAhWgBhnAH3Dm4EJ2sHWfM6nPw\"",
		"mtime": "2027-01-01T17:12:14.224Z",
		"size": 648637,
		"path": "../public/assets/aistudio/Screenshot_20261226-015623_Chrome_4d183fac.png"
	},
	"/assets/aistudio/Screenshot_20261226-015004_Chrome_c7256da2.png": {
		"type": "image/png",
		"etag": "\"a36aa-queGjDpdgnV/lE8IslRv1cD29Fw\"",
		"mtime": "2027-01-01T17:12:14.224Z",
		"size": 669354,
		"path": "../public/assets/aistudio/Screenshot_20261226-015004_Chrome_c7256da2.png"
	},
	"/assets/aistudio/Screenshot_20261230-005924_Chrome_5a244424.png": {
		"type": "image/png",
		"etag": "\"f9673-+9pYDvj7uo82BZ+Mqp9ux4Z6Q+E\"",
		"mtime": "2027-01-01T17:12:14.226Z",
		"size": 0xf9673,
		"path": "../public/assets/aistudio/Screenshot_20261230-005924_Chrome_5a244424.png"
	},
	"/assets/aistudio/Screenshot_20261230-014423_Chrome_e8eb9230.png": {
		"type": "image/png",
		"etag": "\"736bc-53a6Xgo2WRw/N5iufTSgK/bo8q4\"",
		"mtime": "2027-01-01T17:12:14.225Z",
		"size": 472764,
		"path": "../public/assets/aistudio/Screenshot_20261230-014423_Chrome_e8eb9230.png"
	},
	"/assets/aistudio/Screenshot_20261230-020635_Chrome_91ed0538.png": {
		"type": "image/png",
		"etag": "\"2e679-pycS6r0euDM3mIRMBk8VYvmRYhI\"",
		"mtime": "2027-01-01T17:12:14.225Z",
		"size": 190073,
		"path": "../public/assets/aistudio/Screenshot_20261230-020635_Chrome_91ed0538.png"
	},
	"/assets/aistudio/Screenshot_20261230-085947_Chrome_d5e3939c.png": {
		"type": "image/png",
		"etag": "\"763af-4zSW3mJxaAWvD4BJuHvjO1XfuzE\"",
		"mtime": "2027-01-01T17:12:14.224Z",
		"size": 484271,
		"path": "../public/assets/aistudio/Screenshot_20261230-085947_Chrome_d5e3939c.png"
	},
	"/assets/aistudio/Screenshot_20270101-090911_Chrome_61ebb2f3.png": {
		"type": "image/png",
		"etag": "\"57ce2-Sa+0/5E0vv5Sv++QrI9mqPmoKeo\"",
		"mtime": "2027-01-01T17:12:14.224Z",
		"size": 359650,
		"path": "../public/assets/aistudio/Screenshot_20270101-090911_Chrome_61ebb2f3.png"
	},
	"/assets/index-2CtPPwmx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3730a3-r8WrH5w0niPYhu5RdunuSLAaO/E\"",
		"mtime": "2027-01-01T17:12:12.779Z",
		"size": 3616931,
		"path": "../public/assets/index-2CtPPwmx.js"
	},
	"/assets/aistudio/Screenshot_20270101-222356_Chrome_0d10f536.png": {
		"type": "image/png",
		"etag": "\"1bd803-VMNTldB36u/R5jAu45TJj5JpDaY\"",
		"mtime": "2027-01-01T17:12:14.226Z",
		"size": 1824771,
		"path": "../public/assets/aistudio/Screenshot_20270101-222356_Chrome_0d10f536.png"
	},
	"/assets/aistudio/Screenshot_20270101-231007_Chrome_93cd220c.png": {
		"type": "image/png",
		"etag": "\"1c41a2-1hGm9MNC2aPY+phUnAj3XCgkOQY\"",
		"mtime": "2027-01-01T17:12:14.226Z",
		"size": 1851810,
		"path": "../public/assets/aistudio/Screenshot_20270101-231007_Chrome_93cd220c.png"
	}
};
// #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
// node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
// #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_0jRgqU = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_0jRgqU
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
[].filter(Boolean);
// node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
// #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
// #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
// node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new HookableCore();
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
// node_modules/nitro/dist/presets/cloudflare/runtime/_module-handler.mjs
function createHandler(hooks) {
	const nitroApp = useNitroApp();
	const nitroHooks = useNitroHooks();
	return {
		async fetch(request, env, context) {
			globalThis.__env__ = env;
			augmentReq(request, {
				env,
				context
			});
			const ctxExt = {};
			const url = new URL(request.url);
			if (hooks.fetch) {
				const res = await hooks.fetch(request, env, context, url, ctxExt);
				if (res) return res;
			}
			return await nitroApp.fetch(request);
		},
		scheduled(controller, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:scheduled", {
				controller,
				env,
				context
			}) || Promise.resolve());
		},
		email(message, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:email", {
				message,
				event: message,
				env,
				context
			}) || Promise.resolve());
		},
		queue(batch, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:queue", {
				batch,
				event: batch,
				env,
				context
			}) || Promise.resolve());
		},
		tail(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:tail", {
				traces,
				env,
				context
			}) || Promise.resolve());
		},
		trace(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:trace", {
				traces,
				env,
				context
			}) || Promise.resolve());
		}
	};
}
function augmentReq(cfReq, ctx) {
	const req = cfReq;
	req.ip = cfReq.headers.get("cf-connecting-ip") || void 0;
	req.runtime ??= { name: "cloudflare" };
	req.runtime.cloudflare = {
		...req.runtime.cloudflare,
		...ctx
	};
	req.waitUntil = ctx.context?.waitUntil.bind(ctx.context);
}
// node_modules/nitro/dist/presets/cloudflare/runtime/cloudflare-module.mjs
var cloudflare_module_default = createHandler({ fetch(cfRequest, env, context, url) {
	if (env.ASSETS && isPublicAssetURL(url.pathname)) return env.ASSETS.fetch(cfRequest);
} });
export { cloudflare_module_default as default };
