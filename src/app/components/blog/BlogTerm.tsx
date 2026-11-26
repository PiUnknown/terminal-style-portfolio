import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import "./blog-term.css";

export const BLOG_TERMS = {
  classification: {
    title: "Classification",
    label: "classification",
    definition: "A prediction task where the answer is a category, such as yes or no, instead of a number.",
    postId: "ml-fundamentals-3-logistic-regression-predicting-yes-or-no",
  },
  classifier: {
    title: "Classifier",
    label: "classifiers",
    definition: "A model that assigns an example to one of a set of categories, such as yes or no.",
    postId: "ml-fundamentals-3-logistic-regression-predicting-yes-or-no",
  },
  "cross-validation": {
    title: "Cross-validation",
    label: "cross-validation",
    definition: "A way to estimate performance by training and evaluating on several different data splits, then comparing the scores.",
    postId: "ml-fundamentals-7-model-evaluation-and-overfitting-learning-the-pattern-not-the-sample",
  },
  clustering: {
    title: "Clustering",
    label: "clustering",
    definition: "Grouping data points by how similar they are, without being given the correct groups in advance.",
    postId: "ml-fundamentals-5-clustering-finding-groups-in-data-nobody-labeled",
  },
  "decision-tree": {
    title: "Decision tree",
    label: "decision tree",
    definition: "A model that follows a sequence of questions about the inputs until it reaches a prediction.",
    postId: "ml-fundamentals-4-decision-trees-and-random-forests",
  },
  distance: {
    title: "Distance",
    label: "distance",
    definition: "A measure of how far apart two data points are. Euclidean distance is the straight-line gap between them.",
    postId: "ml-fundamentals-5-clustering-finding-groups-in-data-nobody-labeled",
  },
  "gradient-descent": {
    title: "Gradient descent",
    label: "gradient descent",
    definition: "An iterative search that adjusts a model’s parameters in the direction that reduces its loss.",
    postId: "ml-fundamentals-2-linear-regression-fitting-the-best-straight-line",
  },
  "held-out-data": {
    title: "Held-out data",
    label: "held-out data",
    definition: "Examples kept out of training so they can give an independent check on how a model handles unseen data.",
    postId: "ml-fundamentals-7-model-evaluation-and-overfitting-learning-the-pattern-not-the-sample",
  },
  intercept: {
    title: "Intercept",
    label: "intercept",
    definition: "A line’s starting value: the output it predicts when its input is zero. It shifts the line up or down.",
    postId: "ml-fundamentals-2-linear-regression-fitting-the-best-straight-line",
  },
  "k-means": {
    title: "K-means",
    label: "k-means",
    definition: "A clustering method that assigns points to the nearest center, moves each center to its group’s mean, and repeats.",
    postId: "ml-fundamentals-5-clustering-finding-groups-in-data-nobody-labeled",
  },
  labels: {
    title: "Label",
    label: "labels",
    definition: "The correct answer paired with a training example, which a supervised model learns to predict.",
    postId: "ml-fundamentals-1-what-machine-learning-actually-is",
  },
  loss: {
    title: "Loss",
    label: "loss",
    definition: "A number that measures how far a model’s predictions are from the correct answers. Training tries to make it smaller.",
    postId: "ml-fundamentals-2-linear-regression-fitting-the-best-straight-line",
  },
  "linear-regression": {
    title: "Linear regression",
    label: "linear regression",
    definition: "A method that predicts a numeric value using a weighted sum of its input features.",
    postId: "ml-fundamentals-2-linear-regression-fitting-the-best-straight-line",
  },
  overfitting: {
    title: "Overfitting",
    label: "overfitting",
    definition: "When a model learns quirks in its training examples so closely that it performs worse on new data.",
    postId: "ml-fundamentals-7-model-evaluation-and-overfitting-learning-the-pattern-not-the-sample",
  },
  pca: {
    title: "PCA",
    label: "PCA",
    definition: "Principal component analysis finds directions that capture the most variation, then represents each example with fewer coordinates.",
    postId: "ml-fundamentals-9-dimensionality-reduction-squeezing-data-into-fewer-numbers",
  },
  precision: {
    title: "Precision",
    label: "precision",
    definition: "Of the examples a model flags as positive, the share that really are positive.",
    postId: "ml-fundamentals-7-model-evaluation-and-overfitting-learning-the-pattern-not-the-sample",
  },
  probability: {
    title: "Probability",
    label: "probability",
    definition: "A number from 0 to 1 that describes how likely an outcome is, with 0 impossible and 1 certain.",
    postId: "jev",
  },
  "random-forest": {
    title: "Random forest",
    label: "random forest",
    definition: "An ensemble of decision trees trained with varied samples and feature choices, then combined into one prediction.",
    postId: "ml-fundamentals-4-decision-trees-and-random-forests",
  },
  recall: {
    title: "Recall",
    label: "recall",
    definition: "Of all the truly positive examples, the share a model successfully flags.",
    postId: "ml-fundamentals-7-model-evaluation-and-overfitting-learning-the-pattern-not-the-sample",
  },
  scaling: {
    title: "Feature scaling",
    label: "scaling",
    definition: "Changing feature values to comparable ranges so units do not dominate distance or other calculations.",
    postId: "ml-fundamentals-5-clustering-finding-groups-in-data-nobody-labeled",
  },
  similarity: {
    title: "Similarity",
    label: "similarity",
    definition: "A measure of how alike two examples are. In clustering, it is often judged by how close their points sit together.",
    postId: "ml-fundamentals-5-clustering-finding-groups-in-data-nobody-labeled",
  },
  slope: {
    title: "Slope",
    label: "slope",
    definition: "For a straight line, how much the output changes when the input increases by one unit.",
    postId: "ml-fundamentals-2-linear-regression-fitting-the-best-straight-line",
  },
  "training-examples": {
    title: "Training example",
    label: "training examples",
    definition: "An input paired with the answer a supervised model should learn to predict.",
    postId: "ml-fundamentals-1-what-machine-learning-actually-is",
  },
  training: {
    title: "Training",
    label: "training",
    definition: "The process of using examples to adjust a model so its predictions better match the answers.",
    postId: "ml-fundamentals-1-what-machine-learning-actually-is",
  },
  "supervised-learning": {
    title: "Supervised learning",
    label: "supervised learning",
    definition: "Learning from examples that include the correct answer, or label, the model should predict.",
    postId: "ml-fundamentals-1-what-machine-learning-actually-is",
  },
  "unsupervised-learning": {
    title: "Unsupervised learning",
    label: "unsupervised",
    definition: "Learning patterns from data without supplied answer labels. Clustering is one common example.",
    postId: "ml-fundamentals-1-what-machine-learning-actually-is",
  },
  features: {
    title: "Feature",
    label: "features",
    definition: "Inputs that describe an example and give a model information to use when making a prediction.",
    postId: "ml-fundamentals-1-what-machine-learning-actually-is",
  },
  generalization: {
    title: "Generalization",
    label: "generalization",
    definition: "How well a trained model predicts on new inputs it did not see during training.",
    postId: "ml-fundamentals-1-what-machine-learning-actually-is",
  },
} as const;

export type BlogTermId = keyof typeof BLOG_TERMS;

const termShortcode = /(```[\s\S]*?```|~~~[\s\S]*?~~~|`+[^`\n]*`+)|\{\{term:([a-z][a-z0-9-]*)(?:\|([^}]+))?\}\}/g;

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

/** Turns explicit Markdown author markers into inert spans for BlogMarkdown to hydrate. */
export function prepareBlogTermShortcodes(markdown: string) {
  return markdown.replace(termShortcode, (match, code: string | undefined, rawId: string | undefined, rawLabel: string | undefined) => {
    if (code || !rawId || !Object.hasOwn(BLOG_TERMS, rawId)) return match;
    const id = rawId as BlogTermId;
    const label = rawLabel?.trim() || BLOG_TERMS[id].label;
    return `<span data-blog-term="${id}">${escapeHtml(label)}</span>`;
  });
}

type BlogTermPopoverProps = { termId: BlogTermId; label: string };

export function BlogTermPopover({ termId, label }: BlogTermPopoverProps) {
  const term = BLOG_TERMS[termId];
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ignoreNextFocusRef = useRef(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [position, setPosition] = useState({ left: 12, top: 12 });
  const id = useId();
  const open = hovered || focused || pinned;
  const portalRoot = typeof document === "undefined" ? null : document.querySelector(".mobile-app-shell");

  const cancelScheduledClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => setHovered(false), 120);
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && (triggerRef.current?.contains(next) || popoverRef.current?.contains(next))) return;
    setFocused(false);
  };

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !popoverRef.current) return;

    const updatePosition = () => {
      const trigger = triggerRef.current;
      const popover = popoverRef.current;
      if (!trigger || !popover) return;
      const rect = trigger.getBoundingClientRect();
      const panel = popover.getBoundingClientRect();
      const left = Math.max(12, Math.min(rect.left + rect.width / 2 - panel.width / 2, window.innerWidth - panel.width - 12));
      const above = rect.top - 12;
      const below = window.innerHeight - rect.bottom - 12;
      const preferredTop = above >= panel.height + 8 || above >= below
        ? rect.top - panel.height - 8
        : rect.bottom + 8;
      const top = Math.max(12, Math.min(preferredTop, window.innerHeight - panel.height - 12));
      setPosition((current) => current.left === left && current.top === top ? current : { left, top });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    document.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeIfOutside = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && (triggerRef.current?.contains(target) || popoverRef.current?.contains(target))) return;
      setPinned(false);
      setHovered(false);
      setFocused(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const focusWasInPopover = popoverRef.current?.contains(document.activeElement) ?? false;
      setPinned(false);
      setHovered(false);
      setFocused(false);
      if (focusWasInPopover && triggerRef.current) {
        ignoreNextFocusRef.current = true;
        triggerRef.current.focus();
      }
    };
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  useEffect(() => () => cancelScheduledClose(), []);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setPinned((value) => !value);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "Tab" || event.shiftKey || !open) return;
    const link = popoverRef.current?.querySelector<HTMLElement>("a[href]");
    if (!link) return;
    event.preventDefault();
    link.focus();
  };

  const handlePopoverKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const link = popoverRef.current?.querySelector<HTMLElement>("a[href]");
    if (event.shiftKey && event.target === link) {
      event.preventDefault();
      triggerRef.current?.focus();
      return;
    }
    if (event.shiftKey || event.target !== link) return;

    const focusableSelector = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1'])";
    const focusable = Array.from(document.querySelectorAll<HTMLElement>(focusableSelector))
      .filter((element) => !popoverRef.current?.contains(element) && element.getClientRects().length > 0);
    const triggerIndex = focusable.indexOf(triggerRef.current!);
    const next = triggerIndex < 0 ? undefined : focusable[triggerIndex + 1];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        className="blog-term-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        aria-label={`Explain ${label}`}
        onClick={handleClick}
        onKeyDown={handleTriggerKeyDown}
        onMouseEnter={() => { cancelScheduledClose(); setHovered(true); }}
        onMouseLeave={scheduleClose}
        onFocus={() => {
          if (ignoreNextFocusRef.current) {
            ignoreNextFocusRef.current = false;
            return;
          }
          setFocused(true);
        }}
        onBlur={handleBlur}
      >
        {label}
      </button>
      {open && portalRoot && createPortal(
        <div
          ref={popoverRef}
          id={id}
          className="blog-term-popover"
          role="dialog"
          aria-label={`${term.title} definition`}
          style={{ left: `${position.left}px`, top: `${position.top}px` }}
          onMouseEnter={() => { cancelScheduledClose(); setHovered(true); }}
          onMouseLeave={scheduleClose}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={handleBlur}
          onKeyDown={handlePopoverKeyDown}
        >
          <strong className="blog-term-title">{term.title}</strong>
          <span className="blog-term-definition">{term.definition}</span>
          <a className="blog-term-link" href={`/blog/${term.postId}`}>Where this is taught <span aria-hidden="true">→</span></a>
        </div>,
        portalRoot,
      )}
    </>
  );
}
