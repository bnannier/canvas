import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, StyleSheet } from "react-native";
import { Icon } from "../../atoms/icon/icon.js";
import { Image } from "../../atoms/image/image.js";
import { Text, View, innerFill, useFillStyle, useReducedMotion, useTheme, type LayoutStyle } from "../../style/index.js";
import { AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { destructiveText } from "../../style/destructive-text.js";
import { supportsNativeDriver } from "../../style/motion.js";
import { RunningText } from "../trace/trace.running.js";
import { announceTransition } from "./generated-image.accessibility.js";
import { sourceOf } from "./generated-image.logic.js";
import { GENERATED_IMAGE_REVEAL } from "./generated-image.motion.js";
import type { webSkin } from "./generated-image.styles.js";

export interface GeneratedImageProps {
  /** Encoded picture. Takes precedence over bytes and src. A complete data URI also works. */
  base64?: string;
  /** Picture bytes, used when base64 is empty. */
  uint8Array?: Uint8Array;
  /** MIME type for the encoded picture. Defaults to image/png. */
  mediaType?: string;
  /** Remote URI, file URI or bundled asset. Prefer a URI for large images. */
  src?: string | number;
  /** Description of the picture. An empty description makes it decorative. */
  alt?: string;
  /** Width divided by height, shared by every state. Defaults to 1. */
  aspectRatio?: number;
  /** Show the placeholder even when a picture is available. */
  running?: boolean;
  /** Show the failure message. Takes precedence over running. */
  error?: boolean;
  /** Show the entire picture, including letterboxing. */
  contain?: boolean;
  /** Crop the picture to fill the frame (default). */
  cover?: boolean;
  /** Custom placeholder or error message. */
  children?: string;
  /** Root testing hook. */
  testID?: string;
  /** Layout within the parent. */
  style?: LayoutStyle;
}

export function statusOf(p: GeneratedImageProps) {
  if (p.error) return "error";
  if (p.running) return "running";
  return null;
}

const words = { placeholder: "Generating image", error: "The image couldn't be generated" };
const hidden = { "aria-hidden": true, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" } as const;
const easing = Easing.bezier(...GENERATED_IMAGE_REVEAL.easing);
type PictureSource = NonNullable<ReturnType<typeof sourceOf>>;

function Picture({ source, alt, contain, cover, reveal, onError, onReady, part }: {
  source: PictureSource; alt?: string; contain?: boolean; cover?: boolean; reveal: boolean;
  onError(): void; onReady(): void; part?: AnatomyTarget;
}) {
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const onLoad = useCallback(() => setLoaded(true), []);
  const [opacity] = useState(() => new Animated.Value(reveal ? 0 : 1));
  useEffect(() => {
    if (!loaded || !reveal) return;
    if (reduced) { onReady(); return; }
    const animation = Animated.timing(opacity, { toValue: 1, duration: GENERATED_IMAGE_REVEAL.duration, easing, useNativeDriver: supportsNativeDriver });
    animation.start(({ finished }) => { if (finished) onReady(); });
    return () => animation.stop();
  }, [loaded, reveal, reduced, opacity, onReady]);
  return <View {...part} style={StyleSheet.absoluteFill} {...(reveal ? hidden : {})}>
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: reveal && !reduced ? opacity : 1 }]}>
      <Image source={source} alt={alt ?? ""} contain={contain} cover={cover} width="100%" height="100%" onLoad={onLoad} onError={onError} />
    </Animated.View>
  </View>;
}

export function createGeneratedImage(skin: typeof webSkin) {
  return function GeneratedImage(props: GeneratedImageProps) {
    const { base64, uint8Array, src, mediaType, aspectRatio = 1, children, alt } = props;
    const source = useMemo(() => sourceOf(base64, uint8Array, src, mediaType), [base64, uint8Array, src, mediaType]);
    const [failed, setFailed] = useState<typeof source>(null);
    useEffect(() => { setFailed(null); }, [source]);
    const status = statusOf(props);
    const error = status === "error" || (failed !== null && failed === source);
    const waiting = !error && (status === "running" || source === null);
    const [revealing, setRevealing] = useState(waiting);
    const previous = useRef(waiting);
    const onError = useCallback(() => setFailed(source), [source]);
    const onReady = useCallback(() => setRevealing(false), []);
    useEffect(() => {
      if (waiting) setRevealing(true);
      else if (error) setRevealing(false);
      if (previous.current && error) announceTransition(children ?? words.error);
      if (!waiting && !error && !revealing && previous.current) announceTransition(alt);
      if (waiting || error || !revealing) previous.current = waiting;
    }, [waiting, revealing, error, alt, children]);
    const theme = useTheme();
    const { tokens } = theme;
    const fill = useFillStyle("GeneratedImage");
    const frame = useAnatomyPart("Frame"), placeholder = useAnatomyPart("Placeholder"), image = useAnatomyPart("Image"), errorPart = useAnatomyPart("Error");
    const label = children ?? (error ? words.error : words.placeholder);
    return <AnatomyScope><View {...frame} testID={props.testID} accessibilityLiveRegion="polite" aria-live="polite"
      style={[fill, skin.frame, { aspectRatio, backgroundColor: error ? tokens["destructive-soft"] : innerFill(theme, "muted", "soft") }, props.style]}>
      {(waiting || revealing || error) && <View {...(error ? errorPart : placeholder)} style={skin.face}
        {...(error ? {} : { accessibilityRole: "progressbar", accessible: true, accessibilityLabel: label, accessibilityState: { busy: true }, "aria-busy": true })}>
        <Icon decorative image={!error} imageOff={error} size={skin.glyph} destructive={error} muted={!error} />
        <RunningText running={!error}><Text {...(error ? {} : hidden)} numberOfLines={error ? 3 : 2}
          style={[skin.words, { color: error ? destructiveText(tokens) : tokens.foreground }]}>{label}</Text></RunningText>
      </View>}
      {!waiting && !error && source !== null && <Picture key={typeof source === "number" ? source : source.uri} source={source} alt={alt} contain={props.contain} cover={props.cover}
        reveal={revealing} onReady={onReady} onError={onError} part={image} />}
    </View></AnatomyScope>;
  };
}
