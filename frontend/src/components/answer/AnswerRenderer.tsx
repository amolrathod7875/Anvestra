import { isValidElement, cloneElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { safeUrl } from '../../utils/safeUrl';
import { citationHref } from '../../utils/sourceAnchor';
import { requestSourceHighlight } from '../../utils/sourceAnchor';
import type { SourceRecord } from '../../types/research';
import { CodeBlock } from './CodeBlock';

function renderStringWithCitations(text: string, sources: SourceRecord[], sourcePrefix: string): ReactNode {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, index) => {
    if (!part) return null;
    const match = /^\[(\d+)\]$/.exec(part);
    if (match) {
      const source = sources.find((s) => s.id === match[1]);
      if (source) {
        return (
          <a
            key={index}
            href={citationHref(sourcePrefix, match[1])}
            className="cite"
            title={source.title}
            onClick={(event) => {
              event.preventDefault();
              requestSourceHighlight(match[1]);
            }}
          >
            {part}
          </a>
        );
      }
      return <span key={index}>{part}</span>;
    }
    return <span key={index}>{part}</span>;
  });
}

function renderChildren(children: ReactNode, sources: SourceRecord[], sourcePrefix: string): ReactNode {
  if (typeof children === 'string' || typeof children === 'number') {
    return renderStringWithCitations(String(children), sources, sourcePrefix);
  }
  if (Array.isArray(children)) {
    return children.map((child) => renderChildren(child, sources, sourcePrefix));
  }
  if (isValidElement(children)) {
    const props = (children as { props?: { children?: ReactNode } }).props ?? {};
    return cloneElement(children as never, {}, renderChildren(props.children, sources, sourcePrefix));
  }
  return children;
}

interface AnswerRendererProps {
  answer: string;
  sources: SourceRecord[];
  sourcePrefix?: string;
}

export function AnswerRenderer({ answer, sources, sourcePrefix = '' }: AnswerRendererProps) {
  function Paragraph({ children }: { children?: ReactNode }) {
    return <p className="markdown-p">{renderChildren(children, sources, sourcePrefix)}</p>;
  }

  function Anchor({ href, children }: { href?: string; children?: ReactNode }) {
    const url = safeUrl(href);
    if (!url) return <span>{children}</span>;
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
        {children}
      </a>
    );
  }

  function Pre({ children }: { children?: ReactNode }) {
    return <CodeBlock>{children}</CodeBlock>;
  }

  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{ p: Paragraph, a: Anchor, pre: Pre }}
      >
        {answer}
      </ReactMarkdown>
    </div>
  );
}
