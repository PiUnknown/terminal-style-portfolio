import { Component, createElement, Fragment, type ReactNode } from "react";
import { BlogTermPopover, type BlogTermId } from "./BlogTerm";
import { DecisionTreeAnimation } from "./DecisionTreeAnimation";
import { FeaturePrepAnimation } from "./FeaturePrepAnimation";
import { OverfitFitAnimation, ComplexityCurveAnimation, CrossValidationAnimation } from "./EvaluationVisuals";
import { KMeansAnimation, DBSCANAnimation, HierarchicalAnimation, ElbowChart, CrescentComparison, ClusteringFlow } from "./ClusteringVisuals";
import { VotingFlowAnimation, BoostingRoundsAnimation } from "./EnsembleVisuals";
import { ProjectionAnimation, VarianceCurveAnimation } from "./PCAVisuals";
import { IsolationAnimation, ReconstructionAnimation, ThresholdAnimation } from "./AnomalyVisuals";
import { ItemCfAnimation, LatentAnimation, ColdStartAnimation } from "./RecommenderVisuals";
import { LlmGatewayFlow } from "./LlmGatewayFlow";
import { LlmGatewayCompare } from "./LlmGatewayCompare";

class AnimationFallback extends Component<{ children: ReactNode; poster: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div dangerouslySetInnerHTML={{ __html: this.props.poster }} /> : this.props.children; }
}

// A deliberately small allowlist. Markdown cannot import or execute components.
const animations = {
  "decision-tree": DecisionTreeAnimation,
  "feature-prep": FeaturePrepAnimation,
  "k-means": KMeansAnimation,
  "dbscan": DBSCANAnimation,
  "hierarchical": HierarchicalAnimation,
  "elbow-chart": ElbowChart,
  "crescent-comparison": CrescentComparison,
  "clustering-flow": ClusteringFlow,
  "overfit-fit": OverfitFitAnimation,
  "complexity-error": ComplexityCurveAnimation,
  "cv-folds": CrossValidationAnimation,
  "ensemble-vote": VotingFlowAnimation,
  "boosting-rounds": BoostingRoundsAnimation,
  "pca-projection": ProjectionAnimation,
  "pca-variance": VarianceCurveAnimation,
  "isolation-cuts": IsolationAnimation,
  "reconstruction-error": ReconstructionAnimation,
  "threshold-tradeoff": ThresholdAnimation,
  "item-cf-steps": ItemCfAnimation,
  "latent-rotation": LatentAnimation,
  "cold-start": ColdStartAnimation,
  "llm-gateway-flow": LlmGatewayFlow,
  "llm-gateway-compare": LlmGatewayCompare,
};

const reactAttributeNames: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  colspan: "colSpan",
  rowspan: "rowSpan",
  readonly: "readOnly",
  maxlength: "maxLength",
  autofocus: "autoFocus",
  contenteditable: "contentEditable",
  spellcheck: "spellCheck",
  srcset: "srcSet",
  crossorigin: "crossOrigin",
  datetime: "dateTime",
};

const voidElements = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

function styleToObject(style: CSSStyleDeclaration) {
  const result: Record<string, string> = {};
  for (let index = 0; index < style.length; index += 1) {
    const property = style.item(index);
    const name = property.startsWith("--")
      ? property
      : property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
    result[name] = style.getPropertyValue(property);
  }
  return result;
}

function htmlNodeToReact(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
  if (!(node instanceof HTMLElement)) return null;

  const termId = node.dataset.blogTerm as BlogTermId | undefined;
  if (termId) return <BlogTermPopover key={key} termId={termId} label={node.textContent ?? termId} />;

  const tagName = node.tagName.toLowerCase();
  const props: Record<string, unknown> = { key };
  for (const attribute of Array.from(node.attributes)) {
    const name = attribute.name.toLowerCase();
    if (name.startsWith("on")) continue;
    if (name === "style") {
      props.style = styleToObject(node.style);
    } else {
      props[reactAttributeNames[name] ?? name] = attribute.value;
    }
  }

  if (voidElements.has(tagName)) return createElement(tagName, props);
  const children = Array.from(node.childNodes).map((child, index) => (
    <Fragment key={`${key}-${index}`}>{htmlNodeToReact(child, `${key}-${index}`)}</Fragment>
  ));
  return createElement(tagName, props, ...children);
}

function htmlChunk(html: string, key: string): ReactNode {
  if (!html.includes("data-blog-term=")) {
    return <div key={key} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  const template = document.createElement("template");
  template.innerHTML = html;
  const children = Array.from(template.content.childNodes).map((node, index) => (
    <Fragment key={`${key}-${index}`}>{htmlNodeToReact(node, `${key}-${index}`)}</Fragment>
  ));
  return <div key={key}>{children}</div>;
}

/** Replace only registered, block-level placeholders after Markdown rendering.
 * Unknown names retain their supplied poster. Normal Markdown uses the old renderer.
 * No additional React roots: lifecycle, theme and event handling stay in the post.
 */
export function BlogMarkdown({ html }: { html: string }) {
  const pattern = /<div data-blog-animation="([a-z-]+)">\s*(<img\b[^>]*>)\s*<\/div>/g;
  const blocks = [];
  let cursor = 0;
  for (const match of html.matchAll(pattern)) {
    blocks.push(htmlChunk(html.slice(cursor, match.index), `html-${cursor}`));
    const Animation = animations[match[1] as keyof typeof animations];
    blocks.push(Animation ? <AnimationFallback key={`animation-${match.index}`} poster={match[2]}><Animation /></AnimationFallback> : <div key={`fallback-${match.index}`} dangerouslySetInnerHTML={{ __html: match[0] }} />);
    cursor = match.index! + match[0].length;
  }
  blocks.push(htmlChunk(html.slice(cursor), `html-${cursor}`));
  return <>{blocks.map((block, i) => <Fragment key={i}>{block}</Fragment>)}</>;
}
