import { strToU8, zipSync } from "fflate";
import type { Block } from "./loan-agreement";

/**
 * Writes the agreement as a Word file (.docx) in the browser.
 *
 * A .docx is a zip with a few XML files. This writes only what the agreement
 * needs, so nobody has to download a full Word library for one button.
 */

type Run = { text: string; bold?: boolean; size?: number; grey?: boolean };
type Para = { after?: number; before?: number; indent?: boolean; border?: "top" | "bottom"; keepNext?: boolean; pageBreak?: boolean };

const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const COLUMN = 9900; // usable width in twentieths of a point, with 0.8 inch margins on Letter

function esc(text: string) {
    return text
        // Characters XML 1.0 forbids would make Word refuse the file.
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function run({ text, bold, size = 19, grey }: Run) {
    return `<w:r><w:rPr>${bold ? "<w:b/>" : ""}${grey ? '<w:color w:val="525252"/>' : ""}<w:sz w:val="${size}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
}

function para(runs: Run[], p: Para = {}) {
    const props = [
        p.keepNext ? "<w:keepNext/>" : "",
        p.pageBreak ? "<w:pageBreakBefore/>" : "",
        // Word joins neighboring paragraphs with the same border, so the line between them is set too.
        p.border ? `<w:pBdr>${[p.border, "between"].map((side) => `<w:${side} w:val="single" w:sz="4" w:space="4" w:color="A3A3A3"/>`).join("")}</w:pBdr>` : "",
        `<w:spacing w:before="${p.before ?? 0}" w:after="${p.after ?? 80}"/>`,
        p.indent ? '<w:ind w:left="360" w:hanging="360"/>' : "",
    ].join("");
    return `<w:p><w:pPr>${props}</w:pPr>${runs.map(run).join("")}</w:p>`;
}

function table(rows: string[][], widths: number[], borders: boolean) {
    const edge = (name: string) => `<w:${name} w:val="${borders ? "single" : "nil"}" w:sz="4" w:space="0" w:color="A3A3A3"/>`;
    const sides = ["top", "left", "bottom", "right", "insideH", "insideV"].map(edge).join("");
    return `<w:tbl><w:tblPr><w:tblW w:w="${widths.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblBorders>${sides}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>${rows
        .map((cells) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cells.map((c, i) => `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/></w:tcPr>${c}</w:tc>`).join("")}</w:tr>`)
        .join("")}</w:tbl>`;
}

/** Two labels side by side, each with a line to write on. */
function pairs(labels: string[], border: "top" | "bottom", before: number) {
    const cell = (label?: string) => (label ? para([{ text: label, size: 16, grey: true }], { border, before, after: 40 }) : para([]));
    const rows: string[][] = [];
    for (let i = 0; i < labels.length; i += 2) rows.push([cell(labels[i]), para([]), cell(labels[i + 1])]);
    return table(rows, [4750, 400, 4750], false);
}

function body(blocks: Block[]) {
    let breakNext = false;
    return blocks
        .map((b) => {
            switch (b.type) {
                case "pageBreak":
                    breakNext = true;
                    return "";
                case "title": {
                    const title = para([{ text: b.text, bold: true, size: 34 }], { after: 40, pageBreak: breakNext });
                    breakNext = false;
                    return title + (b.sub ? para([{ text: b.sub, size: 22, grey: true }]) : "");
                }
                case "fields":
                    return pairs(b.labels, "bottom", 140) + para([], { after: 40 });
                case "items": {
                    const widths = [COLUMN * 0.36, ...Array(b.headers.length - 1).fill((COLUMN * 0.64) / (b.headers.length - 1))].map(Math.round);
                    const empty = b.headers.map(() => para([{ text: " " }], { before: 50, after: 50 }));
                    return table([b.headers.map((h) => para([{ text: h, bold: true, size: 16 }], { after: 0 })), ...Array(b.rows).fill(empty)], widths, true) + para([], { after: 40 });
                }
                case "text":
                    return para([{ text: b.text }], { before: 60 });
                case "terms":
                    return b.terms.map((t, i) => para([{ text: `${i + 1}.  ` }, { text: `${t.head}. `, bold: true }, { text: t.body }], { indent: true })).join("");
                case "bullets":
                    return b.items.map((item) => para([{ text: item, size: 27 }], { border: "top", before: 120, after: 120 })).join("");
                case "signatures":
                    return pairs(b.people.map((p) => `${p}: signature and date`), "top", 560);
            }
        })
        .join("");
}

export function toDocx(blocks: Block[], paper: "letter" | "a4"): Uint8Array {
    const [width, height] = paper === "a4" ? [11906, 16838] : [12240, 15840];
    const side = Math.round((width - COLUMN) / 2);
    const document = `${HEADER}<w:document xmlns:w="${W}"><w:body>${body(blocks)}<w:sectPr><w:pgSz w:w="${width}" w:h="${height}"/><w:pgMar w:top="850" w:right="${side}" w:bottom="850" w:left="${side}" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const styles = `${HEADER}<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`;
    const types = `${HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`;
    const rel = (type: string, target: string) => `${HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/></Relationships>`;

    return zipSync({
        "[Content_Types].xml": strToU8(types),
        "_rels/.rels": strToU8(rel("officeDocument", "word/document.xml")),
        "word/document.xml": strToU8(document),
        "word/_rels/document.xml.rels": strToU8(rel("styles", "styles.xml")),
        "word/styles.xml": strToU8(styles),
    });
}
