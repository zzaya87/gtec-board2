import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * 에디터가 보낸 HTML 에서 허용한 태그·속성만 남깁니다.
 * <script>, onclick= 같은 이벤트 속성, javascript: 링크는 모두 제거됩니다.
 */
export function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "h2", "h3", "strong", "b", "em", "i", "u", "s", "mark", "span",
      "ul", "ol", "li", "blockquote", "pre", "code", "hr", "a", "img",
      "table", "colgroup", "col", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      span: ["style"],
      mark: ["style", "data-color"],
      p: ["style"],
      h2: ["style"],
      h3: ["style"],
      th: ["colspan", "rowspan", "colwidth", "style"],
      td: ["colspan", "rowspan", "colwidth", "style"],
      col: ["style"],
      code: ["class"],
    },
    allowedStyles: {
      "*": {
        color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
        "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
        "text-align": [/^(left|right|center|justify)$/],
        "min-width": [/^\d+px$/],
        width: [/^\d+px$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
    // 이미지는 http(s) 절대 주소만 허용 (상대 경로·빈 주소 이미지는 통째로 제거)
    exclusiveFilter: (frame) =>
      frame.tag === "img" && !/^https?:\/\//i.test(frame.attribs.src ?? ""),
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" },
      }),
    },
  });
}

/** 본문이 실제로 비어 있는지 (태그만 있고 글자·이미지·표가 없는 경우) */
export function isEmptyHtml(html: string) {
  if (/<(img|table|hr)\b/i.test(html)) return false;
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;|\s/g, "") === "";
}
