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
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2027-01-01T03:21:23.672Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/operators/ar.png": {
		"type": "image/png",
		"etag": "\"d7f5-XPKRfbMnTRcMMwLi9Q1Cqs2AdnM\"",
		"mtime": "2027-01-01T03:21:23.670Z",
		"size": 55285,
		"path": "../public/operators/ar.png"
	},
	"/operators/bk.png": {
		"type": "image/png",
		"etag": "\"64c0-EnW4TKfBh10aV4WYpyo0U35vDEM\"",
		"mtime": "2027-01-01T03:21:23.671Z",
		"size": 25792,
		"path": "../public/operators/bk.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"5b4d-0W8o2SaklLtEh+a9UU5ZxetOYQs\"",
		"mtime": "2027-01-01T03:21:23.673Z",
		"size": 23373,
		"path": "../public/favicon.ico"
	},
	"/placeholder.svg": {
		"type": "image/svg+xml",
		"etag": "\"6fd1-qWQOhyJn/rRMFfFPaVsAALDm3NY\"",
		"mtime": "2027-01-01T03:21:23.672Z",
		"size": 28625,
		"path": "../public/placeholder.svg"
	},
	"/operators/bl.png": {
		"type": "image/png",
		"etag": "\"5af7-pfclzGQHXNmvRcEoF/YHmlGH6Zw\"",
		"mtime": "2027-01-01T03:21:23.671Z",
		"size": 23287,
		"path": "../public/operators/bl.png"
	},
	"/operators/rb.png": {
		"type": "image/png",
		"etag": "\"ef1b-JJzDhhj5zn39y4F9oM0I0BGwIFc\"",
		"mtime": "2027-01-01T03:21:23.671Z",
		"size": 61211,
		"path": "../public/operators/rb.png"
	},
	"/operators/tl.png": {
		"type": "image/png",
		"etag": "\"6b3c-QDKe+jXyyAsjp3SUwDcorOwyJVU\"",
		"mtime": "2027-01-01T03:21:23.671Z",
		"size": 27452,
		"path": "../public/operators/tl.png"
	},
	"/assets/BatchHistory-bLac5g9K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f90-CQZ9mdT8ezr/dx6yyzlDrL7xHuM\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 28560,
		"path": "../public/assets/BatchHistory-bLac5g9K.js"
	},
	"/operators/sk.png": {
		"type": "image/png",
		"etag": "\"1d7f-sV9CggnDPYQQX0n0HIrq00F92KA\"",
		"mtime": "2027-01-01T03:21:23.671Z",
		"size": 7551,
		"path": "../public/operators/sk.png"
	},
	"/assets/DailyClaim-B1QxHQQh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a200-/pFAvmwgN+HHbV7uTxs0p+1lwwY\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 238080,
		"path": "../public/assets/DailyClaim-B1QxHQQh.js"
	},
	"/assets/Farmer-CzjF8Gke.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c5ab-+zXWB9Xnr7ql73nQJC8NDp6n1ss\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 50603,
		"path": "../public/assets/Farmer-CzjF8Gke.js"
	},
	"/assets/GasResultLists-Dv_rqiDO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e72-VOLqE7K1mIJWUXu6J97PMFNQ0+I\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 20082,
		"path": "../public/assets/GasResultLists-Dv_rqiDO.js"
	},
	"/assets/about-BhifmQ1W.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dd2-/9+v8EUQ8q9Mmny80twF+n2bZj4\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 3538,
		"path": "../public/assets/about-BhifmQ1W.js"
	},
	"/assets/account-BKl6puRV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4964-VTWv5d7tkBCN91GnQTj6uuiHtMA\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 18788,
		"path": "../public/assets/account-BKl6puRV.js"
	},
	"/assets/admin-CWmENt8z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ab38-GFBvxpF5KpnqrAHUBVxJqAD4ukc\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 43832,
		"path": "../public/assets/admin-CWmENt8z.js"
	},
	"/assets/anamultools-EtuTVukb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ca-hNPHY+Bip2ppz5e4PndZQcDn+ow\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 202,
		"path": "../public/assets/anamultools-EtuTVukb.js"
	},
	"/assets/araf-QYVPYFVN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"690-ZcTu1gT4cgnnbaUJRN8wr7PkpjQ\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 1680,
		"path": "../public/assets/araf-QYVPYFVN.js"
	},
	"/operators/gp.png": {
		"type": "image/png",
		"etag": "\"13c55-6ulAULHXs8ixmOSZElqAPRwd864\"",
		"mtime": "2027-01-01T03:21:23.673Z",
		"size": 80981,
		"path": "../public/operators/gp.png"
	},
	"/assets/GasLoader-C1L2vH_N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"150dc-w9CuFcUKcUQNJdqCM3PWWJQglWE\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 86236,
		"path": "../public/assets/GasLoader-C1L2vH_N.js"
	},
	"/assets/SecretTools-Dj_ygr1L.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"98-ByeeYUYaxzcf8qN1UekKJ0cN5VM\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 152,
		"path": "../public/assets/SecretTools-Dj_ygr1L.js"
	},
	"/assets/_._lovable.oauth.consent-B9mVfBxz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ee8-hp3+HDRzgF8eMn4j4SX23g4Mi4A\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 3816,
		"path": "../public/assets/_._lovable.oauth.consent-B9mVfBxz.js"
	},
	"/assets/_._lovable.oauth.consent-vyKeVKb4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"365-lAM62wZBoezZNX/UxkuOMv88D4k\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 869,
		"path": "../public/assets/_._lovable.oauth.consent-vyKeVKb4.js"
	},
	"/assets/arrow-down-to-line-C_gM8PFy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-8tcLFxGlAmRGy0QGB3AJIB7S1ME\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 483,
		"path": "../public/assets/arrow-down-to-line-C_gM8PFy.js"
	},
	"/assets/Combination-CjUoZvhq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6bd7-iyHIjBFq0Y6CFV1h3D/h2H2E8kM\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 27607,
		"path": "../public/assets/Combination-CjUoZvhq.js"
	},
	"/assets/arrow-right-BXF0HVOq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-SqJLAzDIZReviqR2b3SgcFjbEzc\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 406,
		"path": "../public/assets/arrow-right-BXF0HVOq.js"
	},
	"/assets/arrow-left-CvZ33zWV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"194-DGlCU2/VCWvYveVf279QGoOK4NY\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 404,
		"path": "../public/assets/arrow-left-CvZ33zWV.js"
	},
	"/assets/batch-history-CZYPRLUG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bf-SS1szSCLqJUZ6WYzTwEM8O9Jr/Q\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 191,
		"path": "../public/assets/batch-history-CZYPRLUG.js"
	},
	"/assets/badge-C1QRKBFm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b08-ZHIX8Au5GNl8N1dXMmSfvfM5KxQ\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 2824,
		"path": "../public/assets/badge-C1QRKBFm.js"
	},
	"/assets/auth-CcvLwkiP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2385-7nmLbXzllM8hanlNAiYtEukmnnk\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 9093,
		"path": "../public/assets/auth-CcvLwkiP.js"
	},
	"/assets/batch-history-ClEpIPLd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c5-XlSm1JX/Rmw4L5cLnZnO5BHdwZs\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 197,
		"path": "../public/assets/batch-history-ClEpIPLd.js"
	},
	"/assets/batch-history-tool-C-SUQWLq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-P4VA1kVv/Pt1juG1kbOJgHyji/E\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 196,
		"path": "../public/assets/batch-history-tool-C-SUQWLq.js"
	},
	"/assets/button-CVyTa-UI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b0-caKv5aFhIZ6znojuD4OLM4aVNII\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 1968,
		"path": "../public/assets/button-CVyTa-UI.js"
	},
	"/assets/calendar-vR8Nid8Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"222-3e/59z9s3M/59Qcgv1HgygtEe7Y\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 546,
		"path": "../public/assets/calendar-vR8Nid8Y.js"
	},
	"/assets/check-Cv1yi-5F.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-ezhnUE2WxaNcMdriYu1wWtMVJck\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 346,
		"path": "../public/assets/check-Cv1yi-5F.js"
	},
	"/assets/chevron-down-THz_Xhyy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16a-oI/+lKpcVGfiKDAFcDn89MQqdl0\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 362,
		"path": "../public/assets/chevron-down-THz_Xhyy.js"
	},
	"/assets/chevron-left-BsP5934t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16c-c1WwcrQEpfyEj0c8WqA//j5TGpM\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 364,
		"path": "../public/assets/chevron-left-BsP5934t.js"
	},
	"/assets/chevron-right-CpEym4Pj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16e-6yixkolQ/mJhwqylUNLSX58DGxE\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 366,
		"path": "../public/assets/chevron-right-CpEym4Pj.js"
	},
	"/assets/circle-x-2Mm2au5I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d9-UcY3Z0vDAwJbaYPnBnmvHcxINYY\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 473,
		"path": "../public/assets/circle-x-2Mm2au5I.js"
	},
	"/assets/clock-Cy601X-H.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"196-OCXsXPgjWQtQlO+sMlrv2Oj/rio\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 406,
		"path": "../public/assets/clock-Cy601X-H.js"
	},
	"/assets/claim-Cxg_Bf0r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10dc5-4f4AColbiBzrYRsscqrLXwNwjcc\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 69061,
		"path": "../public/assets/claim-Cxg_Bf0r.js"
	},
	"/assets/circle-check-BtHRFlUp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ab-Jf+tQ/Ek/syaPzuTm+Mhlp6JKYo\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 427,
		"path": "../public/assets/circle-check-BtHRFlUp.js"
	},
	"/assets/copy-CB_TFvsg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e0-lIm77mdJ7Vo7xfAB3o6+oW9/jOQ\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 480,
		"path": "../public/assets/copy-CB_TFvsg.js"
	},
	"/assets/claim-history-CymkAwGk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3edf-qLrfEtGcsGTUg0z5cJy7GInUoAE\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 16095,
		"path": "../public/assets/claim-history-CymkAwGk.js"
	},
	"/assets/coins-CQVQjCA-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"230-O0B8HTFixU4gwOgaykCqjKS2MB0\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 560,
		"path": "../public/assets/coins-CQVQjCA-.js"
	},
	"/assets/dist-BnPLwz0_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3724-hOB7klcCZzu29HNITIJy/qSBnEE\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 14116,
		"path": "../public/assets/dist-BnPLwz0_.js"
	},
	"/assets/dist-Bx0ta71y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e7-6kxyxEzBL//Y52oS5RExhWwlqYg\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 743,
		"path": "../public/assets/dist-Bx0ta71y.js"
	},
	"/assets/daily-claim-XwrpTWKg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b7-7W+AOEwC0pZVZ1JJ09ruEokqBf8\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 183,
		"path": "../public/assets/daily-claim-XwrpTWKg.js"
	},
	"/assets/dist-OKrtd3Ry.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"478-+bGxsgAUvd38T/Oj9BpSymqD9jA\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 1144,
		"path": "../public/assets/dist-OKrtd3Ry.js"
	},
	"/assets/dist-PcD06LJt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f6-8EGUa7GhkN1ler0k78SCxQEFfTA\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 1014,
		"path": "../public/assets/dist-PcD06LJt.js"
	},
	"/assets/external-link-DIwiT13m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"207-kwciKbCDhOIfp2FLS+ZP+kN4bKs\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 519,
		"path": "../public/assets/external-link-DIwiT13m.js"
	},
	"/assets/farmer-B7Ut2WTj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a6-Qj0dCHdVXt3sVRmmDk/zOzdj/zg\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 166,
		"path": "../public/assets/farmer-B7Ut2WTj.js"
	},
	"/assets/eye-jJsiwBIW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"45c-Hn3KxUGKwj3xCvhghhNMyap0xgI\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 1116,
		"path": "../public/assets/eye-jJsiwBIW.js"
	},
	"/assets/fuel-DlchQXAu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"249-Wp4sNDvNI925nq5j2PMDECwMJ0E\"",
		"mtime": "2027-01-01T03:21:22.021Z",
		"size": 585,
		"path": "../public/assets/fuel-DlchQXAu.js"
	},
	"/assets/gas-loader-C8NMoq5Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b3-V4PM1OKYVg2dbBcL8etV4wpgkLc\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 179,
		"path": "../public/assets/gas-loader-C8NMoq5Y.js"
	},
	"/assets/gas-loader-tool-BAEri-4T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-70lXmFF9w0zhQoez1xk+rm2GBzY\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 184,
		"path": "../public/assets/gas-loader-tool-BAEri-4T.js"
	},
	"/assets/gas-loader-O4z0IO28.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b9-bpeEebyyyFX9V6ifb35FO5yLhR4\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 185,
		"path": "../public/assets/gas-loader-O4z0IO28.js"
	},
	"/assets/gd-collect-CRUdgfXc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4871-rEdVcZ+7vLq1Z6y7zXXUb730Je4\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 18545,
		"path": "../public/assets/gd-collect-CRUdgfXc.js"
	},
	"/assets/history-HfS-1-HO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ef-R3K+rFMpCo/zlgYBb4gp6MJZrgc\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 495,
		"path": "../public/assets/history-HfS-1-HO.js"
	},
	"/assets/input-DaRcoe6c.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3aa-mIWlDQBO7rT9/U6USvcVdUEWq0w\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 938,
		"path": "../public/assets/input-DaRcoe6c.js"
	},
	"/assets/loader-circle-Ba3z4UkP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17c-OVmIgR3gBzfAJMQKg0wTCm6MYdk\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 380,
		"path": "../public/assets/loader-circle-Ba3z4UkP.js"
	},
	"/assets/logo-BLdYa5Dl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"65-PBrUe1MsYhEdssIMJizF8PC9jGc\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 101,
		"path": "../public/assets/logo-BLdYa5Dl.js"
	},
	"/assets/logo-DpoP9iKa.png": {
		"type": "image/png",
		"etag": "\"3eb15-QzpGHD+z16BhLfVgVaRkyOZlfIw\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 256789,
		"path": "../public/assets/logo-DpoP9iKa.png"
	},
	"/assets/play-DZ7XI01Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19a-WcIFGUXSE2s6BlKbhtyvC53XyDk\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 410,
		"path": "../public/assets/play-DZ7XI01Y.js"
	},
	"/assets/log-in-DR3BPoi-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e5-wr8avWayu6O5H0gy4DDLYig4if8\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 485,
		"path": "../public/assets/log-in-DR3BPoi-.js"
	},
	"/assets/power-off-CK_vRFac.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"228-XxuW4K3RKSJ1ZzOpCecMGPvj6bU\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 552,
		"path": "../public/assets/power-off-CK_vRFac.js"
	},
	"/assets/plus-CqiCt8it.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"79d9-OuV5MdXfDoAwIZUsJLka6fBake8\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 31193,
		"path": "../public/assets/plus-CqiCt8it.js"
	},
	"/assets/privacy-BJwOCTAN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12f3-nxxU689Zlk2SrIPis0+RELMQJLU\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 4851,
		"path": "../public/assets/privacy-BJwOCTAN.js"
	},
	"/assets/refresh-cw-Ct3vVY7P.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"254-3bID19y9vFacWJyYxG9BHuDWePs\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 596,
		"path": "../public/assets/refresh-cw-Ct3vVY7P.js"
	},
	"/assets/progress-DgET-4db.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"161f-c6u8AttEO4ZhRRfbfeOk4gW05nQ\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 5663,
		"path": "../public/assets/progress-DgET-4db.js"
	},
	"/assets/key-BogD1DSz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20a-SL/UfkJxw07YVVnm6aRkxsD9W4w\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 522,
		"path": "../public/assets/key-BogD1DSz.js"
	},
	"/assets/math-DSMGu0FS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"239-N4noHLXa/k8LjMy04er3aTpIbZA\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 569,
		"path": "../public/assets/math-DSMGu0FS.js"
	},
	"/assets/routes-BSD_6OI5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d02-eMFPmo+/7A52G27ONFK1K9T3HO8\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 40194,
		"path": "../public/assets/routes-BSD_6OI5.js"
	},
	"/assets/rolldown-runtime-nwr4M8im.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5e2-+Z8Hg8Lse+BjsiYxM0ipxH8qndY\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 1506,
		"path": "../public/assets/rolldown-runtime-nwr4M8im.js"
	},
	"/assets/sparkles-COLHtUNw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"307-tK6PXsZLlNiTXwr5YbBxW7vOQGI\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 775,
		"path": "../public/assets/sparkles-COLHtUNw.js"
	},
	"/assets/square-DbnsLDLZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17f-Ag9RLVTD8hRR5bfz73H79AygK5w\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 383,
		"path": "../public/assets/square-DbnsLDLZ.js"
	},
	"/assets/secret-BNrJH8tS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"914d-zEk010cs7r8rSQ8rzcedTcD7iUg\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 37197,
		"path": "../public/assets/secret-BNrJH8tS.js"
	},
	"/assets/tabs-BqBVPlpA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f04-1t8aPLvMMEa+uliYpwAZSh1fNe8\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 16132,
		"path": "../public/assets/tabs-BqBVPlpA.js"
	},
	"/assets/terms-x0z6OYow.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10d1-BJDsyu74rXTPMsG3fZGeCypWGeU\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 4305,
		"path": "../public/assets/terms-x0z6OYow.js"
	},
	"/assets/styles-CEAStO6x.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"26218-DLPtxo+jFJWDnvlgdnGr1hVz/84\"",
		"mtime": "2027-01-01T03:21:22.024Z",
		"size": 156184,
		"path": "../public/assets/styles-CEAStO6x.css"
	},
	"/assets/search-L2jPNrhA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19d-p9GNjAyw4T/tH+oD6uDCIAH9GQ0\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 413,
		"path": "../public/assets/search-L2jPNrhA.js"
	},
	"/assets/shield-check-DvC8m211.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"233-0+lrlZ1tebRINJW+9CCnF8hduio\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 563,
		"path": "../public/assets/shield-check-DvC8m211.js"
	},
	"/assets/select-CjPCZJ1i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11684-csoJlX6vzpKP0mqAG1cz7Zm3rsU\"",
		"mtime": "2027-01-01T03:21:22.022Z",
		"size": 71300,
		"path": "../public/assets/select-CjPCZJ1i.js"
	},
	"/assets/textarea-CsVLWNVP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"354-3qKTBUrM8S//37UBVAiIVNcGeXs\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 852,
		"path": "../public/assets/textarea-CsVLWNVP.js"
	},
	"/assets/triangle-alert-DJ512Chs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"217-o7x3Nvrp1xa/3RbPlZNfUWJegVo\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 535,
		"path": "../public/assets/triangle-alert-DJ512Chs.js"
	},
	"/assets/trash-2-CL2hXter.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"262-z+drysI8ZRmnozMu2CCMkpfMMIo\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 610,
		"path": "../public/assets/trash-2-CL2hXter.js"
	},
	"/assets/units-CV3HDCN6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"457e-RDZcQx0ZxyMVWmZ3B9MCCkV6TpE\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 17790,
		"path": "../public/assets/units-CV3HDCN6.js"
	},
	"/assets/user-kQgdgPxE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1af-lFKOQzixyB/hfkvkuuREaVKJaps\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 431,
		"path": "../public/assets/user-kQgdgPxE.js"
	},
	"/assets/wallet-Q24Bgycm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"207-LlvnF6RmRSZDZ15Ye+A/ohsPJmg\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 519,
		"path": "../public/assets/wallet-Q24Bgycm.js"
	},
	"/assets/x-7k9m2p-tools-BOxthCz4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cd-Tz/yaeMc800BF2xDEVKXs8TRJD4\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 205,
		"path": "../public/assets/x-7k9m2p-tools-BOxthCz4.js"
	},
	"/assets/aistudio/Screenshot_20261226-014617_Chrome_6f838bc8.png": {
		"type": "image/png",
		"etag": "\"3638e-d5/LicMb6A/WU2Hb0HpppZYGb1c\"",
		"mtime": "2027-01-01T03:21:23.672Z",
		"size": 222094,
		"path": "../public/assets/aistudio/Screenshot_20261226-014617_Chrome_6f838bc8.png"
	},
	"/assets/wallet-CN4c5qEN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48382-C7zLUdyo0eXUHKBDtkrK9V3dxFg\"",
		"mtime": "2027-01-01T03:21:22.023Z",
		"size": 295810,
		"path": "../public/assets/wallet-CN4c5qEN.js"
	},
	"/assets/aistudio/Screenshot_20261226-014754_Chrome_99c2fc7a.png": {
		"type": "image/png",
		"etag": "\"38fc9-34Wopaq6zMrA4i3+atvJT0o+EgM\"",
		"mtime": "2027-01-01T03:21:23.670Z",
		"size": 233417,
		"path": "../public/assets/aistudio/Screenshot_20261226-014754_Chrome_99c2fc7a.png"
	},
	"/assets/aistudio/Screenshot_20261226-014954_Chrome_4c65effb.png": {
		"type": "image/png",
		"etag": "\"9d4dd-G42ahmkUniAdYGeDoHpjz97lILY\"",
		"mtime": "2027-01-01T03:21:23.672Z",
		"size": 644317,
		"path": "../public/assets/aistudio/Screenshot_20261226-014954_Chrome_4c65effb.png"
	},
	"/assets/aistudio/Screenshot_20261226-015623_Chrome_4d183fac.png": {
		"type": "image/png",
		"etag": "\"9e5bd-WOAhWgBhnAH3Dm4EJ2sHWfM6nPw\"",
		"mtime": "2027-01-01T03:21:23.672Z",
		"size": 648637,
		"path": "../public/assets/aistudio/Screenshot_20261226-015623_Chrome_4d183fac.png"
	},
	"/assets/aistudio/Screenshot_20261226-015004_Chrome_c7256da2.png": {
		"type": "image/png",
		"etag": "\"a36aa-queGjDpdgnV/lE8IslRv1cD29Fw\"",
		"mtime": "2027-01-01T03:21:23.672Z",
		"size": 669354,
		"path": "../public/assets/aistudio/Screenshot_20261226-015004_Chrome_c7256da2.png"
	},
	"/assets/aistudio/Screenshot_20261230-013134_Chrome_3d32ee6b.png": {
		"type": "image/png",
		"etag": "\"295be-71SCij+SxBGn1igAK8SIk5iAn7M\"",
		"mtime": "2027-01-01T03:21:23.673Z",
		"size": 169406,
		"path": "../public/assets/aistudio/Screenshot_20261230-013134_Chrome_3d32ee6b.png"
	},
	"/assets/aistudio/Screenshot_20261230-005924_Chrome_5a244424.png": {
		"type": "image/png",
		"etag": "\"f9673-+9pYDvj7uo82BZ+Mqp9ux4Z6Q+E\"",
		"mtime": "2027-01-01T03:21:23.673Z",
		"size": 0xf9673,
		"path": "../public/assets/aistudio/Screenshot_20261230-005924_Chrome_5a244424.png"
	},
	"/assets/index-CDfGeMSo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3730a3-oDJzBVuoMA2r/Co9pCqKFsgR3AA\"",
		"mtime": "2027-01-01T03:21:22.020Z",
		"size": 3616931,
		"path": "../public/assets/index-CDfGeMSo.js"
	},
	"/assets/aistudio/Screenshot_20261230-014423_Chrome_e8eb9230.png": {
		"type": "image/png",
		"etag": "\"736bc-53a6Xgo2WRw/N5iufTSgK/bo8q4\"",
		"mtime": "2027-01-01T03:21:23.673Z",
		"size": 472764,
		"path": "../public/assets/aistudio/Screenshot_20261230-014423_Chrome_e8eb9230.png"
	},
	"/assets/aistudio/Screenshot_20261230-085947_Chrome_d5e3939c.png": {
		"type": "image/png",
		"etag": "\"763af-4zSW3mJxaAWvD4BJuHvjO1XfuzE\"",
		"mtime": "2027-01-01T03:21:23.672Z",
		"size": 484271,
		"path": "../public/assets/aistudio/Screenshot_20261230-085947_Chrome_d5e3939c.png"
	},
	"/assets/aistudio/Screenshot_20261230-020635_Chrome_91ed0538.png": {
		"type": "image/png",
		"etag": "\"2e679-pycS6r0euDM3mIRMBk8VYvmRYhI\"",
		"mtime": "2027-01-01T03:21:23.673Z",
		"size": 190073,
		"path": "../public/assets/aistudio/Screenshot_20261230-020635_Chrome_91ed0538.png"
	},
	"/assets/aistudio/Screenshot_20270101-090911_Chrome_61ebb2f3.png": {
		"type": "image/png",
		"etag": "\"57ce2-Sa+0/5E0vv5Sv++QrI9mqPmoKeo\"",
		"mtime": "2027-01-01T03:21:23.673Z",
		"size": 359650,
		"path": "../public/assets/aistudio/Screenshot_20270101-090911_Chrome_61ebb2f3.png"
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
