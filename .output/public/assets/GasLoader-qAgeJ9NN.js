import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { $ as useToast, F as useControllableState, G as useLayoutEffect2, J as createContextScope, M as createLucideIcon, N as cva, Ot as require_react, T as useSize, U as Primitive, W as createCollection, Y as useComposedRefs, Z as composeEventHandlers, _ as syncGasLoadJobProgress, c as useAuth, h as saveGasLoadJobToFirestore, i as Link, k as cn, l as clearGasWalletKey, p as loadGasLoadJobFromFirestore, u as fetchPublicSettings, v as auth, xt as require_jsx_runtime } from "./index-2CtPPwmx.js";
import { t as Wallet } from "./wallet-CN4c5qEN.js";
import { t as Button } from "./button-U-eBLtZr.js";
import { t as Input } from "./input-DtMsnr_j.js";
import { t as Textarea } from "./textarea-CM12DMa_.js";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent, t as Badge } from "./badge-BQemy9qM.js";
import { t as useDirection } from "./dist-Dwvv3KOU.js";
import { t as clamp } from "./math-DSMGu0FS.js";
import { n as Tag, r as Rocket, t as Progress } from "./progress-DH5vRdhc.js";
import { a as rememberedGasKeys, c as AlertDialogCancel, d as AlertDialogFooter, f as AlertDialogHeader, h as KeyRound, i as rememberGasKey, l as AlertDialogContent, m as AlertDialogTrigger, n as gasNoSendKind, o as AlertDialog, p as AlertDialogTitle, r as isGasBlocked, s as AlertDialogAction, t as GasResultLists, u as AlertDialogDescription } from "./GasResultLists-BLkWy-Ag.js";
import { t as ArrowLeft } from "./arrow-left-DJYOpXU8.js";
import { t as Copy } from "./copy-Bk36kPXU.js";
import { t as LoaderCircle } from "./loader-circle-BewCCvND.js";
import { t as Trash2 } from "./trash-2-wj_bB97U.js";
import { t as RefreshCw } from "./refresh-cw-NBE24cQV.js";
import { t as History } from "./history-CiX5g-9T.js";
import { t as Sparkles } from "./sparkles-CvipCPVy.js";
import { t as PowerOff } from "./power-off-Uz4ClVOe.js";
import { t as Wallet$1 } from "./wallet-DRytftrH.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Settings = createLucideIcon("settings", [["path", {
	d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
	key: "1i5ecw"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
// node_modules/@radix-ui/react-label/dist/index.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var __defProp$1 = Object.defineProperty;
var __name$1 = (target, value) => __defProp$1(target, "name", {
	value,
	configurable: true
});
var Label$1 = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name$1(function Label2(props, forwardedRef) {
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.label, {
		...props,
		ref: forwardedRef,
		onMouseDown: (event) => {
			if (event.target.closest("button, input, select, textarea")) return;
			props.onMouseDown?.(event);
			if (!event.defaultPrevented && event.detail > 1) event.preventDefault();
		}
	});
}, "Label"));
// src/components/ui/label.tsx
var labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70");
var Label = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsx(Label$1, {
	ref,
	className: cn(labelVariants(), className),
	...props
}));
Label.displayName = Label$1.displayName;
// node_modules/@radix-ui/react-slider/dist/index.mjs
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var Orientation = {
	Vertical: "vertical",
	Horizontal: "horizontal"
};
var Direction = {
	LTR: "ltr",
	RTL: "rtl"
};
var PAGE_KEYS = ["PageUp", "PageDown"];
var ARROW_KEYS = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
];
var BACK_KEYS = {
	left: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	right: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowRight"
	],
	bottom: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	top: [
		"Home",
		"PageDown",
		"ArrowUp",
		"ArrowLeft"
	]
};
var THUMB_TRANSFORMS = {
	left: "translateX(-50%)",
	right: "translateX(50%)",
	bottom: "translateY(50%)",
	top: "translateY(-50%)"
};
var SLIDER_NAME = "Slider";
var [Collection, useCollection, createCollectionScope] = createCollection(SLIDER_NAME);
var [createSliderContext, createSliderScope] = createContextScope(SLIDER_NAME, [createCollectionScope]);
var [SliderProvider, useSliderContext] = createSliderContext(SLIDER_NAME);
var Slider$1 = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function Slider2(props, forwardedRef) {
	const { name, min = 0, max = 100, step = 1, orientation = Orientation.Horizontal, disabled = false, minStepsBetweenThumbs = 0, preserveThumbOrder = false, defaultValue = [min], value, onValueChange = /* @__PURE__ */ __name(() => {}, "onValueChange"), onValueCommit = /* @__PURE__ */ __name(() => {}, "onValueCommit"), inverted = false, thumbAlignment = "edge-proportional", form, ...sliderProps } = props;
	const thumbRefs = import_react.useRef(/* @__PURE__ */ new Set());
	const valueIndexToChangeRef = import_react.useRef(0);
	const interactionRef = import_react.useRef(null);
	const [userRequestedValues, setUserRequestedValues] = import_react.useState(null);
	const [thumbSizes, setThumbSizes] = import_react.useState([]);
	const handleThumbSizeChange = import_react.useCallback((index, size) => {
		setThumbSizes((prevThumbSizes) => {
			const prevSize = prevThumbSizes[index];
			if (prevSize?.width === size?.width && prevSize?.height === size?.height) return prevThumbSizes;
			const nextThumbSizes = [...prevThumbSizes];
			nextThumbSizes[index] = size;
			return nextThumbSizes;
		});
	}, []);
	const [control, setControl] = import_react.useState(null);
	const composedRefs = useComposedRefs(forwardedRef, setControl);
	const isCommitPendingRef = import_react.useRef(false);
	const [values = [], setValues] = useControllableState({
		prop: value,
		defaultProp: defaultValue,
		onChange: /* @__PURE__ */ __name((value2) => {
			if (interactionRef.current) [...thumbRefs.current][valueIndexToChangeRef.current]?.focus({
				preventScroll: true,
				focusVisible: interactionRef.current === "keyboard"
			});
			onValueChange(value2);
			if (isCommitPendingRef.current) {
				isCommitPendingRef.current = false;
				onValueCommit(value2);
			}
		}, "onChange")
	});
	const valuesBeforeSlideStartRef = import_react.useRef(values);
	const initialValuesRef = import_react.useRef(values);
	import_react.useEffect(() => {
		const associatedForm = form ? control?.ownerDocument.getElementById(form) : control?.closest("form");
		if (associatedForm instanceof HTMLFormElement) {
			const reset = /* @__PURE__ */ __name(() => {
				interactionRef.current = null;
				setValues(initialValuesRef.current);
			}, "reset");
			associatedForm.addEventListener("reset", reset);
			return () => associatedForm.removeEventListener("reset", reset);
		}
	}, [
		control,
		form,
		setValues
	]);
	function handleSlideStart(value2, thumbIndex) {
		updateValues(value2, thumbIndex);
	}
	__name(handleSlideStart, "handleSlideStart");
	function handleSlideMove(value2) {
		interactionRef.current = "pointer";
		updateValues(value2, valueIndexToChangeRef.current);
	}
	__name(handleSlideMove, "handleSlideMove");
	function handleSlideEnd() {
		if (String(values) !== String(valuesBeforeSlideStartRef.current)) onValueCommit(values);
	}
	__name(handleSlideEnd, "handleSlideEnd");
	function updateValues(value2, atIndex, { commit } = { commit: false }) {
		const decimalCount = Math.max(getDecimalCount(min), getDecimalCount(step));
		const snapToStep = roundValue(Math.round((value2 - min) / step) * step + min, decimalCount);
		const nextValue = clamp(snapToStep, [min, max]);
		const minStepsDistance = multiplyValues(minStepsBetweenThumbs, step);
		function getNextValues(prevValues) {
			const prev = prevValues[atIndex - 1];
			const next = prevValues[atIndex + 1];
			const constrainedValue = preserveThumbOrder ? clamp(nextValue, [prev === void 0 ? min : addValues(prev, minStepsDistance), next === void 0 ? max : addValues(next, -minStepsDistance)]) : nextValue;
			const nextValues = getNextSortedValues(prevValues, constrainedValue, atIndex);
			if (!hasMinStepsBetweenValues(nextValues, minStepsDistance)) return null;
			return {
				nextValues,
				changedIndex: preserveThumbOrder ? atIndex : clamp(atIndex, [nextValues.indexOf(constrainedValue), nextValues.lastIndexOf(constrainedValue)]),
				hasChanged: String(nextValues) !== String(prevValues)
			};
		}
		__name(getNextValues, "getNextValues");
		const requested = getNextValues(values);
		if (requested?.hasChanged) {
			setUserRequestedValues(requested.nextValues);
			isCommitPendingRef.current = commit;
		}
		setValues((prevValues = []) => {
			const next = getNextValues(prevValues);
			if (!next) return prevValues;
			valueIndexToChangeRef.current = next.changedIndex;
			return next.hasChanged ? next.nextValues : prevValues;
		});
	}
	__name(updateValues, "updateValues");
	return /* @__PURE__ */ import_jsx_runtime.jsx(SliderProvider, {
		scope: props.__scopeSlider,
		name,
		disabled,
		min,
		max,
		valueIndexToChangeRef,
		thumbs: thumbRefs.current,
		values,
		orientation,
		thumbAlignment,
		thumbSizes,
		onThumbSizeChange: handleThumbSizeChange,
		form,
		userRequestedValues,
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Collection.Provider, {
			scope: props.__scopeSlider,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Collection.Slot, {
				scope: props.__scopeSlider,
				children: /* @__PURE__ */ import_jsx_runtime.jsx(SliderOrientation, {
					"aria-disabled": disabled || void 0,
					"data-disabled": disabled ? "" : void 0,
					...sliderProps,
					ref: composedRefs,
					onPointerDown: composeEventHandlers(sliderProps.onPointerDown, () => {
						if (!disabled) {
							valuesBeforeSlideStartRef.current = values;
							interactionRef.current = "pointer";
						}
					}),
					orientation,
					min,
					max,
					inverted,
					thumbAlignment,
					onSlideStart: disabled ? void 0 : handleSlideStart,
					onSlideMove: disabled ? void 0 : handleSlideMove,
					onSlideEnd: disabled ? void 0 : handleSlideEnd,
					onHomeKeyDown: () => {
						if (!disabled) {
							interactionRef.current = "keyboard";
							updateValues(min, valueIndexToChangeRef.current, { commit: true });
						}
					},
					onEndKeyDown: () => {
						if (!disabled) {
							interactionRef.current = "keyboard";
							updateValues(max, valueIndexToChangeRef.current, { commit: true });
						}
					},
					onStepKeyDown: ({ event, direction: stepDirection }) => {
						if (!disabled) {
							interactionRef.current = "keyboard";
							const multiplier = PAGE_KEYS.includes(event.key) || event.shiftKey && ARROW_KEYS.includes(event.key) ? 10 : 1;
							const atIndex = valueIndexToChangeRef.current;
							updateValues(getNextStepValue(values[atIndex], {
								min,
								step,
								direction: stepDirection,
								multiplier
							}), atIndex, { commit: true });
						}
					}
				})
			})
		})
	});
}, "Slider"));
var [SliderOrientationProvider, useSliderOrientationContext] = createSliderContext(SLIDER_NAME, {
	startEdge: "left",
	endEdge: "right",
	size: "width",
	direction: 1
});
var SliderOrientation = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderOrientation2(props, forwardedRef) {
	const { orientation, dir, min, max, inverted, thumbAlignment, onSlideStart, onSlideMove, onSlideEnd, onStepKeyDown, ...sliderProps } = props;
	const context = useSliderContext(SLIDER_NAME, props.__scopeSlider);
	const getItems = useCollection(props.__scopeSlider);
	const sliderRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, sliderRef);
	const slideBoundsRef = import_react.useRef(void 0);
	const draggedThumbRef = import_react.useRef(null);
	const grabOffsetRef = import_react.useRef(0);
	const direction = useDirection(dir);
	const isHorizontal = orientation === Orientation.Horizontal;
	const [defaultStartEdge, defaultEndEdge] = isHorizontal ? ["left", "right"] : ["bottom", "top"];
	const isSlidingFromDefaultStart = isHorizontal && direction === Direction.RTL ? inverted : !inverted;
	const startEdge = isSlidingFromDefaultStart ? defaultStartEdge : defaultEndEdge;
	const endEdge = isSlidingFromDefaultStart ? defaultEndEdge : defaultStartEdge;
	const thumbTransform = THUMB_TRANSFORMS[thumbAlignment === "center" ? startEdge : defaultStartEdge];
	function getPointerPosition(event) {
		return isHorizontal ? event.clientX : event.clientY;
	}
	__name(getPointerPosition, "getPointerPosition");
	function getThumbSize(thumb) {
		return (isHorizontal ? thumb?.offsetWidth : thumb?.offsetHeight) ?? 0;
	}
	__name(getThumbSize, "getThumbSize");
	function getSlideBounds() {
		if (!slideBoundsRef.current) {
			const rect = sliderRef.current.getBoundingClientRect();
			const edgePositions = {
				left: rect.left,
				right: rect.left + rect.width,
				top: rect.top,
				bottom: rect.top + rect.height
			};
			slideBoundsRef.current = {
				startPosition: edgePositions[startEdge],
				endPosition: edgePositions[endEdge]
			};
		}
		return slideBoundsRef.current;
	}
	__name(getSlideBounds, "getSlideBounds");
	function getValueFromPointer(pointerPosition, thumb) {
		const thumbTravel = getThumbTravel(getSlideBounds(), getThumbSize(thumb), thumbAlignment);
		const thumbCenter = pointerPosition - grabOffsetRef.current;
		return linearScale(thumbTravel.pointer, [min, max])(thumbCenter);
	}
	__name(getValueFromPointer, "getValueFromPointer");
	return /* @__PURE__ */ import_jsx_runtime.jsx(SliderOrientationProvider, {
		scope: props.__scopeSlider,
		startEdge,
		endEdge,
		direction: isSlidingFromDefaultStart ? 1 : -1,
		size: isHorizontal ? "width" : "height",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(SliderImpl, {
			dir: isHorizontal ? direction : dir,
			"data-orientation": orientation,
			...sliderProps,
			ref: composedRefs,
			style: {
				touchAction: context.disabled ? void 0 : "none",
				...sliderProps.style,
				"--radix-slider-thumb-transform": thumbTransform
			},
			onThumbPointerDown: (event, thumb) => {
				const thumbIndex = getItems().findIndex((item) => item.ref.current === thumb);
				draggedThumbRef.current = thumb;
				grabOffsetRef.current = getGrabOffset(getPointerPosition(event), context.values[thumbIndex], {
					slideBounds: getSlideBounds(),
					thumbSize: getThumbSize(thumb),
					min,
					max,
					thumbAlignment
				});
			},
			onSlideStart: (event) => {
				const pointerPosition = getPointerPosition(event);
				const thumbs = getItems().map((item) => item.ref.current);
				const thumbIndex = getClosestThumbIndex(pointerPosition, context.values, {
					slideBounds: getSlideBounds(),
					thumbSizes: thumbs.map(getThumbSize),
					min,
					max,
					thumbAlignment
				});
				draggedThumbRef.current = thumbs[thumbIndex] ?? null;
				grabOffsetRef.current = 0;
				const value = getValueFromPointer(pointerPosition, draggedThumbRef.current);
				onSlideStart?.(value, thumbIndex);
			},
			onSlideMove: (event) => {
				const value = getValueFromPointer(getPointerPosition(event), draggedThumbRef.current);
				onSlideMove?.(value);
			},
			onSlideEnd: () => {
				slideBoundsRef.current = void 0;
				draggedThumbRef.current = null;
				grabOffsetRef.current = 0;
				onSlideEnd?.();
			},
			onStepKeyDown: (event) => {
				const isBackKey = BACK_KEYS[startEdge].includes(event.key);
				onStepKeyDown?.({
					event,
					direction: isBackKey ? -1 : 1
				});
			}
		})
	});
}, "SliderOrientation"));
var SliderImpl = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderImpl2(props, forwardedRef) {
	const { __scopeSlider, onThumbPointerDown, onSlideStart, onSlideMove, onSlideEnd, onHomeKeyDown, onEndKeyDown, onStepKeyDown, ...sliderProps } = props;
	const context = useSliderContext(SLIDER_NAME, __scopeSlider);
	const isDragging = import_react.useRef(false);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.span, {
		...sliderProps,
		ref: forwardedRef,
		onKeyDown: composeEventHandlers(props.onKeyDown, (event) => {
			if (event.key === "Home") {
				onHomeKeyDown(event);
				event.preventDefault();
			} else if (event.key === "End") {
				onEndKeyDown(event);
				event.preventDefault();
			} else if (PAGE_KEYS.concat(ARROW_KEYS).includes(event.key)) {
				onStepKeyDown(event);
				event.preventDefault();
			}
		}),
		onPointerDown: composeEventHandlers(props.onPointerDown, (event) => {
			const target = event.target;
			target.setPointerCapture(event.pointerId);
			isDragging.current = true;
			event.preventDefault();
			const thumb = getThumbContainingTarget(context.thumbs, target);
			if (thumb) {
				onThumbPointerDown(event, thumb);
				thumb.focus({
					preventScroll: true,
					focusVisible: false
				});
			} else onSlideStart(event);
		}),
		onPointerMove: composeEventHandlers(props.onPointerMove, (event) => {
			if (event.target.hasPointerCapture(event.pointerId)) onSlideMove(event);
		}),
		onPointerUp: composeEventHandlers(props.onPointerUp, (event) => {
			const target = event.target;
			if (target.hasPointerCapture(event.pointerId)) {
				target.releasePointerCapture(event.pointerId);
				onSlideEnd(event);
				isDragging.current = false;
			}
		}),
		onLostPointerCapture: composeEventHandlers(props.onLostPointerCapture, (event) => {
			if (isDragging.current) onSlideEnd(event);
			isDragging.current = false;
		})
	});
}, "SliderImpl"));
var TRACK_NAME = "SliderTrack";
var SliderTrack = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderTrack2(props, forwardedRef) {
	const { __scopeSlider, ...trackProps } = props;
	const context = useSliderContext(TRACK_NAME, __scopeSlider);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.span, {
		"data-disabled": context.disabled ? "" : void 0,
		"data-orientation": context.orientation,
		...trackProps,
		ref: forwardedRef
	});
}, "SliderTrack"));
var RANGE_NAME = "SliderRange";
var SliderRange = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderRange2(props, forwardedRef) {
	const { __scopeSlider, origin, ...rangeProps } = props;
	const context = useSliderContext(RANGE_NAME, __scopeSlider);
	const orientation = useSliderOrientationContext(RANGE_NAME, __scopeSlider);
	const ref = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, ref);
	const valuesCount = context.values.length;
	const ends = context.values.map((value, index) => {
		const percent = convertValueToPercentage(value, context.min, context.max);
		const thumbSize = context.thumbSizes[index]?.[orientation.size];
		return {
			percent,
			offset: context.thumbAlignment === "edge" && thumbSize ? getThumbCenterOffset(thumbSize, percent) : 0
		};
	});
	if (valuesCount < 2) ends.push({
		percent: convertValueToPercentage(origin ?? context.min, context.min, context.max),
		offset: 0
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.span, {
		"data-orientation": context.orientation,
		"data-disabled": context.disabled ? "" : void 0,
		...rangeProps,
		ref: composedRefs,
		style: {
			...props.style,
			[orientation.startEdge]: getRangeStartEdgePosition(ends),
			[orientation.endEdge]: getRangeEndEdgePosition(ends)
		}
	});
}, "SliderRange"));
var [SliderThumbContextProvider, useSliderThumbContext] = createSliderContext("SliderThumb");
var THUMB_PROVIDER_NAME = "SliderThumbProvider";
function SliderThumbProvider(props) {
	const { __scopeSlider, name, children, internal_do_not_use_render } = props;
	const context = useSliderContext(THUMB_PROVIDER_NAME, __scopeSlider);
	const getItems = useCollection(__scopeSlider);
	const [thumb, setThumb] = import_react.useState(null);
	const index = import_react.useMemo(() => thumb ? getItems().findIndex((item) => item.ref.current === thumb) : -1, [getItems, thumb]);
	const size = useSize(thumb);
	const isFormControl = thumb ? !!context.form || !!thumb.closest("form") : true;
	const value = context.values[index];
	const resolvedName = name ?? (context.name ? context.name + (context.values.length > 1 ? "[]" : "") : void 0);
	const percent = value === void 0 ? 0 : convertValueToPercentage(value, context.min, context.max);
	import_react.useEffect(() => {
		if (thumb) {
			context.thumbs.add(thumb);
			return () => {
				context.thumbs.delete(thumb);
			};
		}
	}, [thumb, context.thumbs]);
	const { thumbAlignment, onThumbSizeChange } = context;
	useLayoutEffect2(() => {
		if (index !== -1 && thumbAlignment === "edge") {
			onThumbSizeChange(index, size);
			return () => {
				onThumbSizeChange(index, void 0);
			};
		}
	}, [
		index,
		size,
		thumbAlignment,
		onThumbSizeChange
	]);
	const thumbContext = {
		value,
		name: resolvedName,
		form: context.form,
		isFormControl,
		index,
		thumb,
		onThumbChange: setThumb,
		percent,
		size
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(SliderThumbContextProvider, {
		scope: __scopeSlider,
		...thumbContext,
		children: isFunction(internal_do_not_use_render) ? internal_do_not_use_render(thumbContext) : children
	});
}
__name(SliderThumbProvider, "SliderThumbProvider");
var THUMB_TRIGGER_NAME = "SliderThumbTrigger";
var SliderThumbTrigger = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderThumbTrigger2(props, forwardedRef) {
	const { __scopeSlider, ...thumbProps } = props;
	const context = useSliderContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const orientation = useSliderOrientationContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const { index, value, percent, size, onThumbChange } = useSliderThumbContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const composedRefs = useComposedRefs(forwardedRef, onThumbChange);
	const label = getLabel(index, context.values.length);
	const orientationSize = size?.[orientation.size];
	const thumbInBoundsOffset = orientationSize && context.thumbAlignment !== "center" ? getThumbInBoundsOffset(orientationSize, percent, orientation.direction) : 0;
	return /* @__PURE__ */ import_jsx_runtime.jsx("span", {
		style: {
			transform: "var(--radix-slider-thumb-transform)",
			position: "absolute",
			[orientation.startEdge]: `calc(${percent}% + ${thumbInBoundsOffset}px)`
		},
		children: /* @__PURE__ */ import_jsx_runtime.jsx(Collection.ItemSlot, {
			scope: __scopeSlider,
			children: /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.span, {
				role: "slider",
				"aria-label": props["aria-label"] || label,
				"aria-valuemin": context.min,
				"aria-valuenow": value,
				"aria-valuemax": context.max,
				"aria-orientation": context.orientation,
				"data-orientation": context.orientation,
				"data-disabled": context.disabled ? "" : void 0,
				tabIndex: context.disabled ? void 0 : 0,
				...thumbProps,
				ref: composedRefs,
				style: value === void 0 ? { display: "none" } : props.style,
				onFocus: composeEventHandlers(props.onFocus, () => {
					context.valueIndexToChangeRef.current = index;
				})
			})
		})
	});
}, "SliderThumbTrigger"));
var SliderThumb = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderThumb2(props, forwardedRef) {
	const { __scopeSlider, name, ...thumbProps } = props;
	return /* @__PURE__ */ import_jsx_runtime.jsx(SliderThumbProvider, {
		__scopeSlider,
		name,
		internal_do_not_use_render: ({ index, isFormControl }) => /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(SliderThumbTrigger, {
			...thumbProps,
			ref: forwardedRef,
			__scopeSlider
		}), isFormControl ? /* @__PURE__ */ import_jsx_runtime.jsx(SliderBubbleInput, { __scopeSlider }, index) : null] })
	});
}, "SliderThumb"));
var BUBBLE_INPUT_NAME = "SliderBubbleInput";
var SliderBubbleInput = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderBubbleInput2({ __scopeSlider, onInput, ...props }, forwardedRef) {
	const { index, value, name, form } = useSliderThumbContext(BUBBLE_INPUT_NAME, __scopeSlider);
	const { userRequestedValues } = useSliderContext(BUBBLE_INPUT_NAME, __scopeSlider);
	const ref = import_react.useRef(null);
	const composedRefs = useComposedRefs(ref, forwardedRef);
	const shouldStopInputPropagationRef = import_react.useRef(false);
	const prevValueRef = import_react.useRef(value);
	const handledUserRequestedValuesRef = import_react.useRef(userRequestedValues);
	const prevUserRequestedValuesRef = import_react.useRef(userRequestedValues);
	import_react.useEffect(() => {
		const input = ref.current;
		if (!input) return;
		const inputProto = window.HTMLInputElement.prototype;
		const setValue = Object.getOwnPropertyDescriptor(inputProto, "value").set;
		const prevValue = prevValueRef.current;
		const valueChanged = prevValue !== value;
		prevValueRef.current = value;
		const isUserRequestFromThisRender = userRequestedValues !== prevUserRequestedValuesRef.current;
		prevUserRequestedValuesRef.current = userRequestedValues;
		if (valueChanged && setValue) {
			const hasUnhandledUserRequest = userRequestedValues !== handledUserRequestedValuesRef.current;
			handledUserRequestedValuesRef.current = userRequestedValues;
			const requestedValue = userRequestedValues?.[index];
			shouldStopInputPropagationRef.current = !(hasUnhandledUserRequest && (isUserRequestFromThisRender && requestedValue !== prevValue || requestedValue === value));
			const event = new Event("input", { bubbles: true });
			setValue.call(input, value);
			input.dispatchEvent(event);
			shouldStopInputPropagationRef.current = false;
		}
	}, [
		index,
		value,
		userRequestedValues
	]);
	return /* @__PURE__ */ import_jsx_runtime.jsx(Primitive.input, {
		style: { display: "none" },
		name,
		form,
		...props,
		ref: composedRefs,
		defaultValue: value,
		onInput: composeEventHandlers(onInput, (event) => {
			if (shouldStopInputPropagationRef.current) event.stopPropagation();
		})
	});
}, "SliderBubbleInput"));
function getNextSortedValues(prevValues = [], nextValue, atIndex) {
	const nextValues = [...prevValues];
	nextValues[atIndex] = nextValue;
	return nextValues.sort((a, b) => a - b);
}
__name(getNextSortedValues, "getNextSortedValues");
function convertValueToPercentage(value, min, max) {
	const percentage = 100 / (max - min) * (value - min);
	return clamp(percentage, [0, 100]);
}
__name(convertValueToPercentage, "convertValueToPercentage");
function getLabel(index, totalValues) {
	if (totalValues > 2) return `Value ${index + 1} of ${totalValues}`;
	else if (totalValues === 2) return ["Minimum", "Maximum"][index];
	else return;
}
__name(getLabel, "getLabel");
function getThumbContainingTarget(thumbs, target) {
	return [...thumbs].find((thumb) => thumb.contains(target));
}
__name(getThumbContainingTarget, "getThumbContainingTarget");
function getThumbTravel({ startPosition, endPosition }, thumbSize, thumbAlignment) {
	const direction = Math.sign(endPosition - startPosition);
	const fullTravel = [startPosition, endPosition];
	const insetTravel = [startPosition + thumbSize / 2 * direction, endPosition - thumbSize / 2 * direction];
	switch (thumbAlignment) {
		case "edge": return {
			visual: insetTravel,
			pointer: insetTravel
		};
		case "edge-proportional": return {
			visual: insetTravel,
			pointer: fullTravel
		};
		case "center": return {
			visual: fullTravel,
			pointer: fullTravel
		};
		default: return {
			visual: fullTravel,
			pointer: fullTravel
		};
	}
}
__name(getThumbTravel, "getThumbTravel");
function getGrabOffset(pointerPosition, value, { slideBounds, thumbSize, min, max, thumbAlignment }) {
	if (value === void 0 || thumbAlignment === "edge-proportional") return 0;
	const thumbTravel = getThumbTravel(slideBounds, thumbSize, thumbAlignment);
	return pointerPosition - linearScale([min, max], thumbTravel.pointer)(clamp(value, [min, max]));
}
__name(getGrabOffset, "getGrabOffset");
function getClosestThumbIndex(pointerPosition, values, { slideBounds, thumbSizes, min, max, thumbAlignment }) {
	if (values.length === 0) return -1;
	if (values.length === 1) return 0;
	const thumbs = values.map((value, index) => {
		const thumbSize = thumbSizes[index] ?? 0;
		const thumbTravel = getThumbTravel(slideBounds, thumbSize, thumbAlignment);
		const pointerValue = linearScale(thumbTravel.pointer, [min, max])(pointerPosition);
		const thumbCenter = linearScale([min, max], thumbTravel.visual)(value);
		const previousValue = values[index - 1] ?? -1e400;
		const nextValue = values[index + 1] ?? 1e400;
		return {
			index,
			distance: thumbAlignment === "edge-proportional" ? Math.abs(pointerValue - value) : Math.abs(pointerPosition - thumbCenter) - thumbSize / 2,
			canReachPointer: pointerValue >= previousValue && pointerValue <= nextValue
		};
	});
	const reachableThumbs = thumbs.filter((thumb) => thumb.canReachPointer);
	return (reachableThumbs.length > 0 ? reachableThumbs : thumbs).reduce((closest, thumb) => thumb.distance < closest.distance ? thumb : closest).index;
}
__name(getClosestThumbIndex, "getClosestThumbIndex");
function getThumbInBoundsOffset(width, left, direction) {
	const halfWidth = width / 2;
	return (halfWidth - linearScale([0, 50], [0, halfWidth])(left) * direction) * direction;
}
__name(getThumbInBoundsOffset, "getThumbInBoundsOffset");
function getThumbCenterOffset(thumbSize, percent) {
	return thumbSize / 2 * (50 - percent) / 50;
}
__name(getThumbCenterOffset, "getThumbCenterOffset");
function getRangeStartEdgePosition(ends) {
	if (ends.every((end) => end.offset === 0)) return Math.min(...ends.map((end) => end.percent)) + "%";
	return `min(${ends.map(getRangeEndPosition).join(", ")})`;
}
__name(getRangeStartEdgePosition, "getRangeStartEdgePosition");
function getRangeEndEdgePosition(ends) {
	if (ends.every((end) => end.offset === 0)) return 100 - Math.max(...ends.map((end) => end.percent)) + "%";
	return `calc(100% - max(${ends.map(getRangeEndPosition).join(", ")}))`;
}
__name(getRangeEndEdgePosition, "getRangeEndEdgePosition");
function getRangeEndPosition(end) {
	return end.offset ? `${end.percent}% + ${end.offset}px` : end.percent + "%";
}
__name(getRangeEndPosition, "getRangeEndPosition");
function getStepsBetweenValues(values) {
	return values.slice(0, -1).map((value, index) => values[index + 1] - value);
}
__name(getStepsBetweenValues, "getStepsBetweenValues");
function hasMinStepsBetweenValues(values, minStepsBetweenValues) {
	if (minStepsBetweenValues > 0) {
		const stepsBetweenValues = getStepsBetweenValues(values);
		return Math.min(...stepsBetweenValues) >= minStepsBetweenValues - Math.max(...values.map(Math.abs), minStepsBetweenValues) * Number.EPSILON * 4;
	}
	return true;
}
__name(hasMinStepsBetweenValues, "hasMinStepsBetweenValues");
function linearScale(input, output) {
	return (value) => {
		if (input[0] === input[1] || output[0] === output[1]) return output[0];
		const ratio = (output[1] - output[0]) / (input[1] - input[0]);
		return output[0] + ratio * (value - input[0]);
	};
}
__name(linearScale, "linearScale");
function getDecimalCount(value) {
	if (!Number.isFinite(value)) return 0;
	const str = value.toString();
	if (str.includes("e")) {
		const [coefficient, exponent] = str.split("e");
		const decimalPart2 = coefficient.split(".")[1] || "";
		const exponentNum = Number(exponent);
		return Math.max(0, decimalPart2.length - exponentNum);
	}
	const decimalPart = str.split(".")[1];
	return decimalPart ? decimalPart.length : 0;
}
__name(getDecimalCount, "getDecimalCount");
function roundValue(value, decimalCount) {
	const rounder = Math.pow(10, decimalCount);
	const scaled = value * rounder;
	return Number.isFinite(scaled) ? Math.round(scaled) / rounder : value;
}
__name(roundValue, "roundValue");
function addValues(a, b) {
	const decimalCount = Math.max(getDecimalCount(a), getDecimalCount(b));
	return roundToOperandPrecision(a + b, decimalCount, Math.abs(a) + Math.abs(b));
}
__name(addValues, "addValues");
function multiplyValues(a, b) {
	const decimalCount = getDecimalCount(a) + getDecimalCount(b);
	return roundToOperandPrecision(a * b, decimalCount, Math.abs(a * b));
}
__name(multiplyValues, "multiplyValues");
function roundToOperandPrecision(value, decimalCount, magnitude) {
	if (magnitude * Math.pow(10, decimalCount) >= 1e15) return value;
	return roundValue(value, decimalCount);
}
__name(roundToOperandPrecision, "roundToOperandPrecision");
function getNextStepValue(value, { min, step, direction, multiplier }) {
	const decimalCount = Math.max(getDecimalCount(min), getDecimalCount(step));
	const stepsFromMin = (value - min) / step;
	const nearestSteps = Math.round(stepsFromMin);
	const isAligned = roundValue(nearestSteps * step + min, decimalCount) === roundValue(value, decimalCount);
	let nextSteps;
	if (isAligned) nextSteps = nearestSteps + multiplier * direction;
	else if (direction > 0) nextSteps = Math.ceil(stepsFromMin);
	else nextSteps = Math.floor(stepsFromMin);
	return roundValue(nextSteps * step + min, decimalCount);
}
__name(getNextStepValue, "getNextStepValue");
function isFunction(value) {
	return typeof value === "function";
}
__name(isFunction, "isFunction");
// src/components/ui/slider.tsx
var Slider = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ import_jsx_runtime.jsxs(Slider$1, {
	ref,
	className: cn("relative flex w-full touch-none select-none items-center", className),
	...props,
	children: [/* @__PURE__ */ import_jsx_runtime.jsx(SliderTrack, {
		className: "relative h-2 w-full grow overflow-hidden rounded-full bg-secondary",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(SliderRange, { className: "absolute h-full bg-primary" })
	}), /* @__PURE__ */ import_jsx_runtime.jsx(SliderThumb, { className: "block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" })]
}));
Slider.displayName = Slider$1.displayName;
// src/pages/GasLoader.tsx
var POLL_INTERVAL_MS = 4e3;
var ACTIVE_JOB_KEY = "gl_active_job_id";
async function copyTextSafe(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		const box = document.createElement("textarea");
		box.value = text;
		box.style.position = "fixed";
		box.style.opacity = "0";
		document.body.appendChild(box);
		box.select();
		const ok = document.execCommand("copy");
		box.remove();
		return ok;
	}
}
var keyAddressCache = /* @__PURE__ */ new Map();
async function parseInputLinesAsync(raw, isCancelled) {
	const addresses = [];
	const invalid = [];
	const seen = /* @__PURE__ */ new Set();
	const lines = raw.split(/[\s,;]+/).filter(Boolean);
	for (let i = 0; i < lines.length; i++) {
		if (i % 200 === 199) {
			await new Promise((r) => setTimeout(r, 0));
			if (isCancelled()) return null;
		}
		const line = lines[i];
		let addr = null;
		if (/^0x[a-fA-F0-9]{40}$/.test(line)) addr = line;
		else if (/^(0x)?[a-fA-F0-9]{64}$/.test(line)) {
			const pk = line.startsWith("0x") ? line : "0x" + line;
			if (!keyAddressCache.has(pk)) try {
				const derived = new Wallet(pk).address;
				keyAddressCache.set(pk, derived);
				rememberGasKey(derived, pk);
			} catch {
				keyAddressCache.set(pk, null);
			}
			addr = keyAddressCache.get(pk) ?? null;
		}
		if (!addr) {
			invalid.push(line);
			continue;
		}
		const lower = addr.toLowerCase();
		if (seen.has(lower)) continue;
		seen.add(lower);
		addresses.push(addr);
	}
	return {
		addresses,
		invalid
	};
}
var GasLoader = ({ fixedNetwork } = {}) => {
	const { toast } = useToast();
	const { user, session, loading: authLoading } = useAuth();
	const accessPassword = "";
	const storageKey = `${ACTIVE_JOB_KEY}${fixedNetwork ? `:${fixedNetwork}` : ""}:${user?.id || "signed-out"}`;
	const [rawInput, setRawInput] = import_react.useState("");
	const [parsing, setParsing] = import_react.useState(false);
	const [parsed, setParsed] = import_react.useState([]);
	const [invalid, setInvalid] = import_react.useState([]);
	const [delaySec, setDelaySec] = import_react.useState(0);
	const [batchName, setBatchName] = import_react.useState("");
	const [network, setNetwork] = import_react.useState(fixedNetwork ?? "celo");
	const [networkLoaded, setNetworkLoaded] = import_react.useState(false);
	const [loaderEnabled, setLoaderEnabled] = import_react.useState(true);
	import_react.useEffect(() => {
		if (fixedNetwork) {
			setNetworkLoaded(true);
			return;
		}
		const saved = localStorage.getItem("gl_network");
		if (saved === "celo" || saved === "xdc" || saved === "fuse") setNetwork(saved);
		setNetworkLoaded(true);
	}, []);
	import_react.useEffect(() => {
		if (networkLoaded && !fixedNetwork) localStorage.setItem("gl_network", network);
	}, [network, networkLoaded]);
	const [jobId, setJobId] = import_react.useState(null);
	import_react.useEffect(() => {
		setJob(null);
		setWallets([]);
		setJobId(user ? localStorage.getItem(storageKey) : null);
	}, [user?.id]);
	const [job, setJob] = import_react.useState(null);
	const [wallets, setWallets] = import_react.useState([]);
	const [submitting, setSubmitting] = import_react.useState(false);
	const [cancelling, setCancelling] = import_react.useState(false);
	const [decryptingKeys, setDecryptingKeys] = import_react.useState(false);
	const [clearingKeys, setClearingKeys] = import_react.useState(false);
	const [workerError, setWorkerError] = import_react.useState(null);
	const [serverLost, setServerLost] = import_react.useState(false);
	const [retryingResume, setRetryingResume] = import_react.useState(false);
	const [savedEncryptedKeys, setSavedEncryptedKeys] = import_react.useState({});
	const pollTimer = import_react.useRef(null);
	const lastSyncJobSig = import_react.useRef("");
	const lastSyncWallets = import_react.useRef(/* @__PURE__ */ new Map());
	const firestoreSavedRef = import_react.useRef(/* @__PURE__ */ new Set());
	const firestoreSavingRef = import_react.useRef(/* @__PURE__ */ new Set());
	const firestoreCheckedRef = import_react.useRef(/* @__PURE__ */ new Set());
	const autoResumedRef = import_react.useRef(/* @__PURE__ */ new Set());
	import_react.useEffect(() => {
		accessPassword.trim();
	}, [accessPassword]);
	import_react.useEffect(() => {
		let mounted = true;
		const refresh = async () => {
			{
				const settings = await fetchPublicSettings();
				if (!mounted) return;
				setLoaderEnabled(settings.all_tools_enabled);
				return;
			}
		};
		refresh();
		return () => {
			mounted = false;
		};
	}, []);
	import_react.useEffect(() => {
		if (jobId) return;
		let cancelled = false;
		const timer = window.setTimeout(async () => {
			setParsing(true);
			const result = await parseInputLinesAsync(rawInput, () => cancelled);
			if (cancelled || !result) return;
			setParsed(result.addresses);
			setInvalid(result.invalid);
			setParsing(false);
		}, 250);
		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	}, [rawInput, jobId]);
	const getAuthToken = async () => {
		return await auth.currentUser?.getIdToken() ?? null;
	};
	const apiBase = "/api";
	const fetchStatus = async (id) => {
		const token = await getAuthToken();
		if (!token) return;
		try {
			const res = await fetch(`${apiBase}/gas-loader-status`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token}`
				},
				body: JSON.stringify({
					job_id: id,
					include_wallets: true
				})
			});
			if (res.status === 401) {
				setJob(null);
				setWallets([]);
				toast({
					title: "আবার লগইন করুন",
					description: "আপনার অ্যাকাউন্টে আবার লগইন করুন।",
					variant: "destructive"
				});
				return;
			}
			if (!res.ok) return;
			const data = await res.json();
			setWorkerError(typeof data.worker_error === "string" ? data.worker_error : null);
			if (data.job) {
				setServerLost(false);
				const nextJob = data.job;
				const nextWallets = data.wallets || [];
				if (user?.id && !firestoreSavingRef.current.has(id) && !firestoreSavedRef.current.has(id) && !firestoreCheckedRef.current.has(id)) {
					firestoreCheckedRef.current.add(id);
					loadGasLoadJobFromFirestore(user.id, id).then((stored) => {
						if (!stored.job) return;
						firestoreSavedRef.current.add(id);
						const encMap = {};
						for (const w of stored.wallets) if (w.encrypted_key) encMap[w.wallet_address.toLowerCase()] = w.encrypted_key;
						if (Object.keys(encMap).length > 0) setSavedEncryptedKeys((prev) => ({
							...encMap,
							...prev
						}));
						const storedSigMap = new Map(stored.wallets.map((w) => [w.wallet_address.toLowerCase(), `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`]));
						const changed = nextWallets.filter((w) => {
							const lower = w.wallet_address.toLowerCase();
							const sig = `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`;
							lastSyncWallets.current.set(lower, sig);
							return storedSigMap.get(lower) !== sig;
						});
						const storedJobSig = `${stored.job.status}|${stored.job.done}|${stored.job.failed}`;
						const nextJobSig = `${nextJob.status}|${nextJob.done}|${nextJob.failed}`;
						lastSyncJobSig.current = nextJobSig;
						if (storedJobSig !== nextJobSig || changed.length > 0) syncGasLoadJobProgress({
							jobId: id,
							status: nextJob.status,
							done: nextJob.done,
							failed: nextJob.failed,
							wallets: changed.map((w) => ({
								wallet_address: w.wallet_address,
								status: w.status,
								tx_hash: w.tx_hash,
								error_message: w.error_message,
								processed_at: w.processed_at,
								retried: Boolean(w.retried)
							}))
						});
					}).catch(() => {});
				}
				setJob(nextJob);
				setWallets((prev) => {
					const prevEnc = /* @__PURE__ */ new Map();
					for (const w of prev) if (w.encrypted_key) prevEnc.set(w.wallet_address.toLowerCase(), w.encrypted_key);
					return nextWallets.map((w) => {
						const lower = w.wallet_address.toLowerCase();
						if (w.status === "success") return {
							...w,
							encrypted_key: null
						};
						const enc = w.encrypted_key ?? savedEncryptedKeys[lower] ?? prevEnc.get(lower) ?? null;
						return enc ? {
							...w,
							encrypted_key: enc
						} : w;
					});
				});
				if (user?.id && firestoreSavedRef.current.has(id)) {
					const jobSig = `${nextJob.status}|${nextJob.done}|${nextJob.failed}`;
					const changed = nextWallets.filter((w) => {
						const lower = w.wallet_address.toLowerCase();
						const sig = `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`;
						if (lastSyncWallets.current.get(lower) === sig) return false;
						lastSyncWallets.current.set(lower, sig);
						return true;
					});
					if (jobSig !== lastSyncJobSig.current || changed.length > 0) {
						lastSyncJobSig.current = jobSig;
						syncGasLoadJobProgress({
							jobId: id,
							status: nextJob.status,
							done: nextJob.done,
							failed: nextJob.failed,
							wallets: changed.map((w) => ({
								wallet_address: w.wallet_address,
								status: w.status,
								tx_hash: w.tx_hash,
								error_message: w.error_message,
								processed_at: w.processed_at,
								retried: Boolean(w.retried)
							}))
						});
					}
				}
				if (nextJob.status === "completed" && pollTimer.current) {
					clearInterval(pollTimer.current);
					pollTimer.current = null;
				}
			} else if (user?.id) {
				const stored = await loadGasLoadJobFromFirestore(user.id, id).catch(() => ({
					job: null,
					wallets: []
				}));
				if (stored.job) {
					setJob(stored.job);
					setWallets(stored.wallets);
					firestoreSavedRef.current.add(id);
					lastSyncJobSig.current = `${stored.job.status}|${stored.job.done}|${stored.job.failed}`;
					lastSyncWallets.current = new Map(stored.wallets.map((w) => [w.wallet_address.toLowerCase(), `${w.status}|${w.tx_hash ?? ""}|${w.error_message ?? ""}|${w.retried ? 1 : 0}`]));
					const encMap = {};
					for (const w of stored.wallets) if (w.encrypted_key) encMap[w.wallet_address.toLowerCase()] = w.encrypted_key;
					setSavedEncryptedKeys((prev) => ({
						...prev,
						...encMap
					}));
					const isUnfinished = stored.job.status === "pending" || stored.job.status === "running";
					if (isUnfinished && !autoResumedRef.current.has(id)) {
						autoResumedRef.current.add(id);
						try {
							const resumeRes = await fetch(`${apiBase}/gas-loader-resume`, {
								method: "POST",
								headers: {
									"Content-Type": "application/json",
									Authorization: `Bearer ${token}`
								},
								body: JSON.stringify({
									job_id: id,
									batch_name: stored.job.batch_name,
									network: stored.job.network,
									delay_ms: stored.job.delay_ms,
									wallets: stored.wallets.map(({ wallet_address, status, tx_hash, error_message, processed_at, retried }) => ({
										wallet_address,
										status,
										tx_hash,
										error_message,
										processed_at,
										retried
									}))
								})
							});
							if (resumeRes.ok) {
								setServerLost(false);
								setWorkerError(null);
								toast({
									title: "ব্যাচটি আবার চালু হয়েছে",
									description: "বাকি ওয়ালেটগুলো থেকে কাজ চলছে।"
								});
								if (!pollTimer.current) pollTimer.current = window.setInterval(() => {
									fetchStatus(id);
								}, POLL_INTERVAL_MS);
								return;
							}
							const errData = await resumeRes.json().catch(() => ({}));
							setWorkerError(typeof errData?.error === "string" ? errData.error : `HTTP ${resumeRes.status}`);
							setServerLost(true);
						} catch (resumeErr) {
							setWorkerError(resumeErr instanceof Error ? resumeErr.message : "রিজিউম করা যায়নি");
							setServerLost(true);
						}
					} else setServerLost(isUnfinished);
					if (pollTimer.current) {
						clearInterval(pollTimer.current);
						pollTimer.current = null;
					}
				} else {
					setJob(null);
					setWallets([]);
					setJobId(null);
					localStorage.removeItem(storageKey);
				}
			} else {
				setJob(null);
				setWallets([]);
				setJobId(null);
				localStorage.removeItem(storageKey);
			}
		} catch (e) {
			console.warn("status poll failed", e);
		}
	};
	import_react.useEffect(() => {
		if (!jobId) {
			if (pollTimer.current) {
				clearInterval(pollTimer.current);
				pollTimer.current = null;
			}
			return;
		}
		fetchStatus(jobId);
		pollTimer.current = window.setInterval(() => {
			fetchStatus(jobId);
		}, POLL_INTERVAL_MS);
		return () => {
			if (pollTimer.current) {
				clearInterval(pollTimer.current);
				pollTimer.current = null;
			}
		};
	}, [
		jobId,
		session?.access_token,
		user?.id
	]);
	const successCount = import_react.useMemo(() => wallets.filter((w) => w.status === "success").length, [wallets]);
	const enoughCount = import_react.useMemo(() => wallets.filter((w) => gasNoSendKind(w) === "enough").length, [wallets]);
	const noGasCount = import_react.useMemo(() => wallets.filter((w) => gasNoSendKind(w) === "nogas").length, [wallets]);
	const blockedCount = import_react.useMemo(() => wallets.filter((w) => isGasBlocked(w)).length, [wallets]);
	const failedCount = import_react.useMemo(() => wallets.filter((w) => w.status === "failed").length - enoughCount - noGasCount - blockedCount, [
		wallets,
		enoughCount,
		noGasCount,
		blockedCount
	]);
	const pendingCount = import_react.useMemo(() => wallets.filter((w) => w.status === "pending" || w.status === "processing").length, [wallets]);
	const failureReasons = import_react.useMemo(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const w of wallets) {
			if (w.status !== "failed") continue;
			if (gasNoSendKind(w) !== null || isGasBlocked(w)) continue;
			const msg = (w.error_message || "").toLowerCase();
			let label = "অন্যান্য / GoodDollar এরর";
			if (/timed out|timeout|aborted/.test(msg)) label = "টাইমআউট (স্লো IP বা সার্ভার)";
			else if (/rpc balance check/.test(msg)) label = "RPC ব্যালেন্স চেক ব্যর্থ";
			else if (/429|rate limit|too many/.test(msg)) label = "রেট লিমিট (429)";
			else if (/http 5\d\d|nonce|underpriced|already known|bad gateway|service unavailable/.test(msg)) label = "GoodDollar সার্ভার ব্যস্ত (5xx/nonce)";
			else if (/tunnel|proxy|upstream|socket|connection|invalid http|econnreset/.test(msg)) label = "প্রক্সি / নেটওয়ার্ক সংযোগ সমস্যা";
			else if (/faucet abuse|ban|blacklist/.test(msg)) label = "GoodDollar সাময়িক ব্লক";
			else if (/cantop|limit reached/.test(msg)) label = "ওয়ালেট লিমিট শেষ (canTop=false)";
			else if (/cancelled/.test(msg)) label = "ইউজার বন্ধ করেছেন";
			else if (w.error_message) label = w.error_message.slice(0, 55);
			counts.set(label, (counts.get(label) ?? 0) + 1);
		}
		return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
	}, [wallets]);
	const handleClear = () => {
		setRawInput("");
		setParsed([]);
		setInvalid([]);
	};
	const handleSubmit = async () => {
		accessPassword.trim();
		const name = batchName.trim();
		if (!name) {
			toast({
				title: "ব্যাচের নাম দিন",
				description: "এই ব্যাচের একটি নাম দিন।",
				variant: "destructive"
			});
			return;
		}
		if (parsed.length === 0) {
			toast({
				title: "সঠিক ওয়ালেট দিন",
				variant: "destructive"
			});
			return;
		}
		setSubmitting(true);
		try {
			const token = await getAuthToken();
			const walletKeys = {};
			for (const addr of parsed) {
				const pk = rememberedGasKeys.get(addr.toLowerCase());
				if (pk) walletKeys[addr.toLowerCase()] = pk;
			}
			const res = await fetch(`${apiBase}/gas-loader`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token || ""}`
				},
				body: JSON.stringify({
					wallets: parsed,
					delay_ms: delaySec * 1e3,
					batch_name: name,
					network,
					...Object.keys(walletKeys).length > 0 ? { wallet_keys: walletKeys } : {}
				})
			});
			if (res.status === 401) {
				localStorage.removeItem("gl_admin_pw");
				sessionStorage.removeItem("gl_admin_pw");
				throw new Error("আবার লগইন করুন");
			}
			const data = await res.json();
			if (!res.ok || !data?.job_id) throw new Error(data?.error || `HTTP ${res.status}`);
			const submittedJobId = data.job_id;
			const submittedWallets = [...parsed];
			const submittedWalletKeys = { ...walletKeys };
			const submittedNetwork = network;
			const submittedDelayMs = delaySec * 1e3;
			const submittedOwnerId = user?.id ?? null;
			setJobId(submittedJobId);
			localStorage.setItem(storageKey, submittedJobId);
			setRawInput("");
			setParsed([]);
			setBatchName("");
			toast({
				title: "অনুরোধ পাঠানো হয়েছে",
				description: data.skipped > 0 ? `"${name}" — ${data.total - data.skipped} টি ওয়ালেটের অনুরোধ পাঠানো হয়েছে। ${data.skipped} টিতে আগেই গ্যাস আনা হয়েছে, তাই সেগুলো বাদ গেছে।` : `"${name}" — ${data.total} টি ওয়ালেটের অনুরোধ পাঠানো হয়েছে।`
			});
			setSubmitting(false);
			if (submittedOwnerId && token) {
				firestoreSavingRef.current.add(submittedJobId);
				(async () => {
					try {
						let encryptedKeys = {};
						const plainEntries = Object.entries(submittedWalletKeys);
						if (plainEntries.length > 0) {
							const CHUNK = 2500;
							const chunks = [];
							for (let i = 0; i < plainEntries.length; i += CHUNK) chunks.push(Object.fromEntries(plainEntries.slice(i, i + CHUNK)));
							const results = await Promise.all(chunks.map(async (chunkObj) => {
								try {
									const cRes = await fetch("/api/gas-loader-crypto", {
										method: "POST",
										headers: {
											"Content-Type": "application/json",
											Authorization: `Bearer ${token}`
										},
										body: JSON.stringify({
											action: "encrypt",
											keys: chunkObj
										})
									});
									if (!cRes.ok) return {};
									const cData = await cRes.json();
									return cData?.encrypted && typeof cData.encrypted === "object" ? cData.encrypted : {};
								} catch (err) {
									console.warn("key encrypt failed", err);
									return {};
								}
							}));
							for (const part of results) encryptedKeys = {
								...encryptedKeys,
								...part
							};
						}
						await saveGasLoadJobToFirestore({
							ownerId: submittedOwnerId,
							jobId: submittedJobId,
							batchName: name,
							network: submittedNetwork,
							delayMs: submittedDelayMs,
							wallets: submittedWallets,
							encryptedKeys
						});
						firestoreSavedRef.current.add(submittedJobId);
						lastSyncJobSig.current = "pending|0|0";
						lastSyncWallets.current = new Map(submittedWallets.map((addr) => [addr.toLowerCase(), "pending|||0"]));
						if (Object.keys(encryptedKeys).length > 0) setSavedEncryptedKeys((prev) => ({
							...prev,
							...encryptedKeys
						}));
					} catch (saveErr) {
						console.warn("Firestore save failed", saveErr);
						toast({
							title: "ডাটাবেসে ব্যাকআপ সেভ হয়নি",
							description: "সার্ভারে কাজ চলছে, তবে ব্যাকআপ সেভ করতে সমস্যা হয়েছে।",
							variant: "destructive"
						});
					} finally {
						firestoreSavingRef.current.delete(submittedJobId);
					}
				})();
			}
			return;
		} catch (e) {
			toast({
				title: "অনুরোধ পাঠানো যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setSubmitting(false);
		}
	};
	const handleNewBatch = () => {
		if (jobId) autoResumedRef.current.delete(jobId);
		setJobId(null);
		setJob(null);
		setWallets([]);
		setSavedEncryptedKeys({});
		setWorkerError(null);
		setServerLost(false);
		lastSyncJobSig.current = "";
		lastSyncWallets.current = /* @__PURE__ */ new Map();
		localStorage.removeItem(storageKey);
	};
	const handleRetryResume = async () => {
		if (!jobId) return;
		setRetryingResume(true);
		autoResumedRef.current.delete(jobId);
		try {
			await fetchStatus(jobId);
		} finally {
			setRetryingResume(false);
		}
	};
	const failedWithSavedKeys = import_react.useMemo(() => wallets.filter((w) => w.status === "failed" && Boolean(w.encrypted_key || savedEncryptedKeys[w.wallet_address.toLowerCase()])), [wallets, savedEncryptedKeys]);
	const handleCopySavedFailedKeys = async () => {
		if (!jobId || !user?.id) return;
		setDecryptingKeys(true);
		try {
			const token = await getAuthToken();
			if (!token) throw new Error("আবার লগইন করুন");
			let source = failedWithSavedKeys.map((w) => ({
				address: w.wallet_address,
				encrypted_key: w.encrypted_key || savedEncryptedKeys[w.wallet_address.toLowerCase()] || ""
			}));
			if (source.length === 0) source = (await loadGasLoadJobFromFirestore(user.id, jobId)).wallets.filter((w) => w.status === "failed" && w.encrypted_key).map((w) => ({
				address: w.wallet_address,
				encrypted_key: w.encrypted_key
			}));
			source = source.filter((item) => item.encrypted_key);
			if (source.length === 0) {
				toast({
					title: "সেভ থাকা ব্যর্থ কী নেই",
					variant: "destructive"
				});
				return;
			}
			const decrypted = {};
			const CHUNK = 1e3;
			for (let i = 0; i < source.length; i += CHUNK) {
				const res = await fetch("/api/gas-loader-crypto", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`
					},
					body: JSON.stringify({
						action: "decrypt",
						items: source.slice(i, i + CHUNK)
					})
				});
				if (!res.ok) throw new Error("কী আনলক করা যায়নি");
				const data = await res.json();
				if (data?.keys && typeof data.keys === "object") Object.assign(decrypted, data.keys);
			}
			const keys = source.map((item) => decrypted[item.address.toLowerCase()]).filter((k) => Boolean(k));
			if (keys.length === 0) {
				toast({
					title: "কোনো কী আনলক হয়নি",
					variant: "destructive"
				});
				return;
			}
			if (await copyTextSafe(keys.join("\n"))) toast({
				title: `${keys.length} টি ব্যর্থ কী কপি হয়েছে`,
				description: "ডাটাবেস থেকে নিরাপদে আনলক করে কপি করা হয়েছে।"
			});
			else toast({
				title: "কপি করা যায়নি",
				variant: "destructive"
			});
		} catch (e) {
			toast({
				title: "কী কপি করা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setDecryptingKeys(false);
		}
	};
	const handleClearSavedFailedKeys = async () => {
		if (!jobId || !failedWithSavedKeys.length) return;
		setClearingKeys(true);
		try {
			for (const w of failedWithSavedKeys) await clearGasWalletKey(jobId, w.wallet_address);
			const cleared = new Set(failedWithSavedKeys.map((w) => w.wallet_address.toLowerCase()));
			setWallets((prev) => prev.map((w) => cleared.has(w.wallet_address.toLowerCase()) ? {
				...w,
				encrypted_key: null
			} : w));
			setSavedEncryptedKeys((prev) => {
				const next = { ...prev };
				for (const addr of cleared) delete next[addr];
				return next;
			});
			toast({ title: "সেভ থাকা ব্যর্থ কী মুছে ফেলা হয়েছে" });
		} catch (e) {
			toast({
				title: "মোছা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setClearingKeys(false);
		}
	};
	const handleCancel = async () => {
		if (!jobId) return;
		accessPassword.trim();
		setCancelling(true);
		try {
			const token = await getAuthToken();
			const res = await fetch(`${apiBase}/gas-loader-cancel`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${token || ""}`
				},
				body: JSON.stringify({ jobId })
			});
			if (res.status === 401) {
				toast({
					title: "আবার লগইন করুন",
					variant: "destructive"
				});
				return;
			}
			const data = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
			toast({
				title: "ব্যাচ বন্ধ হয়েছে",
				description: `${data.cancelled ?? 0} pending wallet(s) marked failed.`
			});
			fetchStatus(jobId);
		} catch (e) {
			toast({
				title: "বন্ধ করা যায়নি",
				description: e?.message || "পরে আবার চেষ্টা করুন",
				variant: "destructive"
			});
		} finally {
			setCancelling(false);
		}
	};
	const total = job?.total ?? 0;
	const processed = (job?.done ?? 0) + (job?.failed ?? 0);
	const progressPct = total ? Math.round(processed / total * 100) : 0;
	const isJobActive = !!job && (job.status === "pending" || job.status === "running");
	const isJobDone = !!job && job.status === "completed";
	if (authLoading) return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "p-8 text-center text-muted-foreground",
		children: "লোড হচ্ছে…"
	});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "min-h-screen bg-background flex flex-col items-center justify-center gap-5 p-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "text-2xl font-bold",
				children: "ফ্রিতে গ্যাস ফি নিন"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				asChild: true,
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/auth?next=/gas-loader",
					children: "লগইন করুন"
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				asChild: true,
				variant: "ghost",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/",
					children: "ড্যাশবোর্ডে ফিরুন"
				})
			})
		]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "aurora-bg min-h-screen bg-background p-4 md:p-8",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "max-w-3xl mx-auto space-y-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("header", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/",
						className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "w-4 h-4" }), " ড্যাশবোর্ড"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/batch-history",
						className: "inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80 hover:text-primary transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "w-3.5 h-3.5" }), " আমার ইতিহাস"]
					})]
				}),
				!loaderEnabled && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-2xl border border-destructive/40 bg-destructive/10 p-4 flex items-start gap-3 animate-fade-in",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(PowerOff, { className: "w-5 h-5 text-destructive shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-0.5 min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-semibold text-destructive",
							children: "গ্যাস নেওয়া আপাতত বন্ধ"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-destructive/80",
							children: "পরে আবার চেষ্টা করুন।"
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-center space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
						className: "text-3xl md:text-4xl font-bold heading-shimmer inline-flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "w-7 h-7 text-primary float-slow" }), fixedNetwork === "base" ? "Base নেটওয়ার্কে ETH গ্যাস নিন" : "ফ্রিতে গ্যাস ফি নিন"]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-muted-foreground text-xs md:text-sm",
						children: fixedNetwork === "base" ? "GoodDollar · Base (ETH)" : "Celo · XDC"
					})]
				}),
				job && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "color-card card-indigo shimmer-sheen border-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
						className: "pb-2 flex-row items-start justify-between space-y-0 gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-indigo",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Rocket, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
									className: "text-sm font-semibold",
									children: isJobDone ? "শেষ ব্যাচ সম্পন্ন" : "চলতি ব্যাচ"
								}), job.batch_name && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs text-primary font-medium truncate mt-0.5 inline-flex items-center gap-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Tag, { className: "w-3 h-3" }),
										" ",
										job.batch_name
									]
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
							variant: isJobActive ? "default" : "secondary",
							children: {
								pending: "অপেক্ষায়",
								running: "চলছে",
								completed: "সম্পন্ন"
							}[job.status]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-muted-foreground",
									children: [
										processed,
										" / ",
										total,
										" টি সম্পন্ন"
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono text-foreground",
									children: [progressPct, "%"]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Progress, { value: progressPct }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "গ্যাস এসেছে"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: successCount || job.done
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "আগেই গ্যাস আছে বা আনা হয়েছে"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: enoughCount
										})]
									}),
									noGasCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "GoodDollar গ্যাস দেয়নি (ওয়ালেট খালি)"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: noGasCount
										})]
									}),
									blockedCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "কয়েন তোলার ৩ দিন হয়নি"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: blockedCount
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "ব্যর্থ"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: wallets.length ? failedCount : job.failed
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "rounded-lg bg-muted/30 p-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-muted-foreground",
											children: "অপেক্ষায়"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "font-semibold text-foreground",
											children: pendingCount
										})]
									})
								]
							}),
							failureReasons.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-border/60 bg-muted/20 p-2.5 text-xs space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "font-semibold text-foreground",
									children: "ব্যর্থতার প্রধান কারণ:"
								}), failureReasons.map(([label, count]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2 text-muted-foreground",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "truncate",
										children: label
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "font-semibold text-foreground shrink-0",
										children: count
									})]
								}, label))]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2 flex-wrap",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => jobId && fetchStatus(jobId),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "w-3.5 h-3.5 mr-1" }), " হালনাগাদ"]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2",
									children: [isJobActive && !serverLost && /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialog, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTrigger, {
										asChild: true,
										children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "destructive",
											disabled: cancelling,
											children: [cancelling ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5 mr-1" }), "ব্যাচ বন্ধ করুন"]
										})
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle, { children: "এই ব্যাচ বন্ধ করবেন?" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogDescription, { children: "অপেক্ষায় থাকা ওয়ালেটের কাজ বন্ধ হবে। সফল ওয়ালেট অপরিবর্তিত থাকবে।" })] }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel, { children: "চালু রাখুন" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction, {
										onClick: handleCancel,
										className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
										children: "হ্যাঁ, বন্ধ করুন"
									})] })] })] }), (isJobDone || serverLost) && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										variant: "outline",
										onClick: handleNewBatch,
										children: "নতুন ব্যাচ"
									})]
								})]
							}),
							workerError && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-semibold",
									children: "প্রক্সি / সার্ভার সমস্যা:"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "break-words mt-0.5",
									children: workerError
								})]
							}),
							serverLost && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-foreground flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-semibold",
									children: "ব্যাচটি স্বয়ংক্রিয়ভাবে চালু করা যায়নি।"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-muted-foreground mt-0.5",
									children: [
										"বাকি ওয়ালেটগুলো আবার চালু করতে ",
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "“আবার চালু করুন”" }),
										" বাটনে চাপুন।"
									]
								})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "outline",
									onClick: handleRetryResume,
									disabled: retryingResume,
									children: [retryingResume ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "w-3.5 h-3.5 mr-1" }), "আবার চালু করুন"]
								})]
							}),
							failedWithSavedKeys.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "text-xs flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(KeyRound, { className: "w-4 h-4 text-amber-500 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"ডাটাবেসে ",
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: failedWithSavedKeys.length }),
										" টি ব্যর্থ ওয়ালেটের কী নিরাপদে সেভ আছে।"
									] })]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
										size: "sm",
										variant: "outline",
										onClick: handleCopySavedFailedKeys,
										disabled: decryptingKeys,
										children: [decryptingKeys ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 mr-1 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5 mr-1" }), "সেভ থাকা ব্যর্থ কী কপি করুন"]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialog, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTrigger, {
										asChild: true,
										children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "ghost",
											className: "text-destructive hover:text-destructive",
											disabled: clearingKeys,
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5 mr-1" }), "কী মুছুন"]
										})
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle, { children: "সেভ থাকা ব্যর্থ কী মুছে ফেলবেন?" }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogDescription, { children: [
										"ডাটাবেস থেকে এই ব্যাচের ",
										failedWithSavedKeys.length,
										" টি ব্যর্থ ওয়ালেটের এনক্রিপ্টেড কী স্থায়ীভাবে মুছে যাবে। আগে কপি করে নিন।"
									] })] }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel, { children: "বাতিল" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction, {
										onClick: handleClearSavedFailedKeys,
										className: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
										children: "হ্যাঁ, মুছুন"
									})] })] })] })]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(GasResultLists, { wallets }),
							isJobActive && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-muted-foreground text-center",
								children: "পেজ বন্ধ করলেও বা ফোন/ইন্টারনেট অফ করলেও সার্ভারে এই ব্যাচের কাজ চলতেই থাকবে।"
							})
						]
					})]
				}),
				!isJobActive && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "color-card card-cyan shimmer-sheen border-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
							className: "pb-2 flex-row items-center gap-3 space-y-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-cyan",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Wallet$1, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
								className: "text-sm font-semibold",
								children: "ওয়ালেটের ঠিকানা বা প্রাইভেট কী দিন"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
									value: rawInput,
									onChange: (e) => setRawInput(e.target.value),
									placeholder: `0xAbC1234...\n0x123...64hex private key\n...`,
									className: "min-h-[180px] font-mono text-xs bg-card/70 border-border/60"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Badge, {
											variant: "secondary",
											className: "bg-card/70",
											children: "ওয়ালেট শনাক্ত হয়েছে"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											onClick: handleClear,
											variant: "ghost",
											size: "sm",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-4 h-4 mr-1" }), " মুছুন"]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "ml-auto flex items-center gap-2 text-xs",
											children: [
												parsing && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin text-muted-foreground" }),
												/* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
													variant: "secondary",
													className: "bg-card/70",
													children: ["সঠিক: ", parsed.length]
												}),
												invalid.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Badge, {
													variant: "destructive",
													children: ["ভুল: ", invalid.length]
												})
											]
										})
									]
								}),
								invalid.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "font-medium text-destructive mb-1",
										children: "ভুলগুলো বাদ পড়েছে:"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("pre", {
										className: "font-mono whitespace-pre-wrap break-all text-destructive/80",
										children: [invalid.slice(0, 8).join("\n"), invalid.length > 8 && `\n…and ${invalid.length - 8} more`]
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "color-card card-rose shimmer-sheen border-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
							className: "pb-2 flex-row items-center gap-3 space-y-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-rose",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Tag, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardTitle, {
								className: "text-sm font-semibold inline-flex items-center gap-1",
								children: ["ব্যাচের নাম ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-destructive",
									children: "*"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								value: batchName,
								onChange: (e) => setBatchName(e.target.value.slice(0, 80)),
								placeholder: "যেমন: সকালের ব্যাচ",
								className: "h-11 bg-card/70 border-border/60",
								maxLength: 80
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-muted-foreground",
								children: "এই ইতিহাস শুধু আপনার অ্যাকাউন্টে থাকবে।"
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "color-card card-amber shimmer-sheen border-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(CardHeader, {
							className: "pb-2 flex-row items-center gap-3 space-y-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "icon-chip icon-amber",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Settings, { className: "w-4 h-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsx(CardTitle, {
								className: "text-sm font-semibold",
								children: "সেটিংস"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(CardContent, {
							className: "space-y-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Label, {
									className: "text-xs mb-2 block",
									children: "নেটওয়ার্ক"
								}),
								fixedNetwork ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "h-10 rounded-lg border border-primary bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider flex items-center justify-center",
									children: "Base (ETH)"
								}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "grid grid-cols-3 gap-2",
									children: [
										"celo",
										"xdc",
										"fuse"
									].map((n) => /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										type: "button",
										onClick: () => setNetwork(n),
										className: `h-10 rounded-lg border text-xs font-bold uppercase tracking-wider transition ${network === n ? "bg-primary text-primary-foreground border-primary" : "bg-card/70 border-border/60 text-muted-foreground hover:border-primary/40"}`,
										children: n === "celo" ? "Celo" : n === "xdc" ? "XDC" : "Fuse"
									}, n))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", { className: "text-[10px] text-muted-foreground mt-1" })
							] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex justify-between text-xs mb-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Label, { children: "অনুরোধের মাঝে বিরতি" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-muted-foreground font-semibold",
									children: [delaySec, " সেকেন্ড"]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Slider, {
								value: [delaySec],
								onValueChange: (v) => setDelaySec(v[0]),
								min: 0,
								max: 10,
								step: 1
							})] })]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "sticky bottom-4 flex justify-center pt-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialog, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTrigger, {
							asChild: true,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "lg",
								className: "btn-premium text-primary-foreground w-full max-w-md font-semibold tracking-wide",
								disabled: parsed.length === 0 || submitting || !batchName.trim() || !loaderEnabled,
								children: [!loaderEnabled ? /* @__PURE__ */ import_jsx_runtime.jsx(PowerOff, { className: "w-4 h-4 mr-2" }) : submitting ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Rocket, { className: "w-4 h-4 mr-2" }), !loaderEnabled ? "আপাতত বন্ধ" : `ফ্রিতে গ্যাস নিন (${parsed.length} ওয়ালেট)`]
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogContent, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogTitle, { children: "গ্যাসের অনুরোধ পাঠাবেন?" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogDescription, {
							asChild: true,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-2 text-sm",
								children: [
									false,
									!batchName.trim() && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-destructive",
										children: "ব্যাচের নাম দিন।"
									}),
									batchName.trim() && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-semibold text-foreground",
											children: [
												"\"",
												batchName.trim(),
												"\""
											]
										}),
										" ",
										"— ",
										parsed.length,
										" টি ওয়ালেট, ",
										delaySec,
										" সেকেন্ড বিরতি।"
									] }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: "ফলাফল শুধু আপনার অ্যাকাউন্টে দেখা যাবে।" })] })
								]
							})
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogCancel, { children: "বাতিল" }), /* @__PURE__ */ import_jsx_runtime.jsx(AlertDialogAction, {
							onClick: handleSubmit,
							disabled: submitting || !batchName.trim(),
							className: "btn-premium text-primary-foreground",
							children: "গ্যাসের অনুরোধ পাঠান"
						})] })] })] })
					})
				] })
			]
		})
	});
};
export { GasLoader as t };
