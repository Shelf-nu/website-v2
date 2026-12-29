/**
 * Turns a few answers about an equipment room into a loan agreement and a
 * one-page rules sheet.
 *
 * Everything here is pure: the page shows, prints and exports the same list of
 * blocks, so the preview can't say something the Word file doesn't.
 */

export type Borrower = "adults" | "minors" | "staff";
export type Signing = "loan" | "term";
export type Gear = "camera" | "audio" | "stage" | "computers" | "tools";
export type Length = "1" | "2" | "3" | "5w" | "7" | "term";
export type Renew = "no" | "once" | "ask";
export type Late = "warn" | "pause" | "fee";
export type LostAfter = "7" | "14" | "30";
export type Damage = "case" | "careless" | "all";
export type Place = "anywhere" | "ask" | "site";

export type Answers = {
    room: string;
    contact: string;
    borrower: Borrower;
    signing: Signing;
    gear: Gear[];
    length: Length;
    renew: Renew;
    late: Late;
    fee: string;
    lostAfter: LostAfter;
    damage: Damage;
    place: Place;
    projectOnly: boolean;
    training: boolean;
};

export const DEFAULT_ANSWERS: Answers = {
    room: "",
    contact: "",
    borrower: "adults",
    signing: "loan",
    gear: ["camera", "audio"],
    length: "3",
    renew: "once",
    late: "warn",
    fee: "",
    lostAfter: "14",
    damage: "careless",
    place: "anywhere",
    projectOnly: true,
    training: false,
};

export type Block =
    | { type: "title"; text: string; sub: string }
    | { type: "fields"; labels: string[] }
    | { type: "items"; headers: string[]; rows: number }
    | { type: "text"; text: string }
    | { type: "terms"; terms: { head: string; body: string }[] }
    | { type: "bullets"; items: string[] }
    | { type: "signatures"; people: string[] }
    | { type: "pageBreak" };

const LENGTH_TEXT: Record<Length, string> = {
    "1": "1 day",
    "2": "2 days",
    "3": "3 days",
    "5w": "5 working days",
    "7": "7 days",
    term: "the end of the term",
};

const CARE: Record<Gear, string> = {
    camera: "I will carry cameras and lenses in their cases, keep them away from sand, rain and liquids, and copy my files off the memory cards before I return them.",
    audio: "I will switch recorders and microphones off, take out used batteries and coil cables loosely.",
    stage: "I will let lights cool before I pack them, and weigh down stands. I will not hang anything over people unless trained staff have checked it.",
    computers: "I will copy my files, sign out of my accounts and turn off any device lock before I return a computer or tablet.",
    tools: "I will wear the right protection, use tools only for what they are made for, and return them clean.",
};

const WALL_CARE: Record<Gear, string> = {
    camera: "Cameras: keep them in the case, away from sand and rain. Empty the memory cards.",
    audio: "Audio: switch it off, take out used batteries, coil cables loosely.",
    stage: "Lights: let them cool before packing, and weigh down stands.",
    computers: "Computers: copy your files, then sign out of every account.",
    tools: "Tools: wear protection and return them clean.",
};

const lengthRule = (length: Length) =>
    length === "term" ? `until ${LENGTH_TEXT.term}` : `for up to ${LENGTH_TEXT[length]}`;

export function buildAgreement(a: Answers): Block[] {
    const room = a.room.trim() || "the equipment room";
    const contact = a.contact.trim();
    const ask = contact ? `${room} (${contact})` : room;
    const minors = a.borrower === "minors";
    const payer = minors ? "my parent or guardian and I" : "I";
    const work = a.borrower === "staff" ? "work for this organization" : "my course or an approved project";
    const fee = a.fee.trim() || "________";

    const renew = {
        no: "Loans can't be extended.",
        once: "I can ask for one extension before the due time. The answer is no if someone else is waiting.",
        ask: "I can ask for an extension before the due time. Staff decide.",
    }[a.renew];

    const late = {
        warn: "The first time I am late I get a written warning. The second time I can't borrow for one week. After that, I can't borrow for one month.",
        pause: "For every day I am late, I can't borrow for one week.",
        fee: `A late return costs ${fee} for each day, until I return it or it is treated as lost. I can't borrow again until it is paid.`,
    }[a.late];

    const damage = {
        case: `${cap(room)} decides case by case whether I pay for the repair or replacement, and explains why.`,
        careless: `If it happened because I was careless or broke these rules, ${payer} will pay for the repair or replacement. Normal wear, and accidents I could not have prevented, are not charged. If I keep it and don't return it, ${payer} will pay for the replacement.`,
        all: `Whatever the cause, ${payer} will pay for the repair, or for the replacement if it is lost or can't be repaired. Normal wear is not charged.`,
    }[a.damage];

    const place = {
        anywhere: "I may take the equipment off site.",
        ask: "I will ask before I take the equipment off site.",
        site: "The equipment stays on site.",
    }[a.place];

    const terms = [
        {
            head: "Who is responsible",
            body: `I am responsible for the equipment from the moment I take it until staff check it back in. Others may help me use it, but I will not lend it on.${a.projectOnly ? ` I will use it only for ${work}, not for private or paid jobs.` : ""}`,
        },
        ...(a.training
            ? [{ head: "Training", body: "I have done the training this equipment needs, or will do it before I use it." }]
            : []),
        {
            head: "Before I leave",
            body: "I will check that everything is there and works, and tell staff about anything missing or damaged. If I find a fault later, I will report it the same day.",
        },
        {
            head: "How long",
            body: `I may keep equipment ${lengthRule(a.length)}. ${renew} It counts as returned when staff have checked it in, not when I leave it at the door.`,
        },
        {
            head: "If I am late",
            body: `If I know I will be late, I will tell ${ask} before the due time. ${late} I can't borrow anything else while something is late. After ${a.lostAfter} days it is treated as lost.`,
        },
        {
            head: "Taking care of it",
            body: [
                place,
                a.place === "site" ? "I will not leave it unattended." : "I will not leave it unattended or overnight in a vehicle.",
                ...a.gear.map((g) => CARE[g]),
            ].join(" "),
        },
        {
            head: "Damage, loss and theft",
            body: `I will report it as soon as I notice, and the same day at the latest. I will not try to repair it myself. If it is stolen, I will report it to the police and pass on the report number. ${damage}`,
        },
        {
            head: "If I disagree",
            body: `I can ask ${ask} to look again at a charge or a borrowing pause, and I will get an answer in writing.`,
        },
    ];

    const wall = [
        a.length === "term"
            ? "Bring it back by the end of the term."
            : `Keep it for up to ${LENGTH_TEXT[a.length]}.`,
        {
            no: "No extensions. Bring it back on time.",
            once: "Need longer? Ask before it is due. One extension, if nobody is waiting.",
            ask: "Need longer? Ask before it is due.",
        }[a.renew],
        "Check it before you leave. Tell us what is missing or broken.",
        ...(a.training ? ["Some equipment needs training first. Ask us."] : []),
        "You borrowed it, so you look after it. Don't lend it on.",
        {
            anywhere: "Don't leave it unattended or overnight in a vehicle.",
            ask: "Ask before you take it off site. Never leave it overnight in a vehicle.",
            site: "It stays on site. Don't leave it unattended.",
        }[a.place],
        ...a.gear.map((g) => WALL_CARE[g]),
        "Broken, lost or stolen? Tell us the same day. Don't repair it yourself.",
        {
            warn: "Late? First a warning, then a week without borrowing, then a month.",
            pause: "Late? Every day late means a week without borrowing.",
            fee: `Late? ${cap(fee)} for each day.`,
        }[a.late],
        "Hand it to staff. Left at the door is not returned.",
    ];

    return [
        { type: "title", text: "Equipment loan agreement", sub: a.room.trim() },
        {
            type: "fields",
            labels: [
                "Name",
                a.borrower === "staff" ? "Department" : "Student or member number",
                "Email",
                "Phone",
                ...(minors ? ["Parent or guardian", "Their phone"] : []),
                ...(a.signing === "loan" ? ["Taken out (date, time)", "Due back (date, time)"] : ["Valid from", "Valid until"]),
            ],
        },
        ...(a.signing === "loan"
            ? [{ type: "items" as const, headers: ["Item, with accessories", "ID", "Value", "Condition out", "Condition in"], rows: 5 }]
            : [{ type: "text" as const, text: `This agreement covers everything I borrow from ${room} between these dates. Each loan is recorded separately, with its items and due date.` }]),
        { type: "terms", terms },
        {
            type: "signatures",
            people: ["Borrower", ...(minors ? ["Parent or guardian"] : []), "For the equipment room"],
        },
        { type: "pageBreak" },
        { type: "title", text: "Borrowing equipment: the rules", sub: a.room.trim() },
        { type: "bullets", items: wall },
        ...(contact ? [{ type: "text" as const, text: `Questions? ${contact}` }] : []),
    ];
}

/** Things worth checking before use, for the answers that carry a risk. */
export function cautions(a: Answers): string[] {
    const out: string[] = [];
    if (a.borrower === "minors")
        out.push("A signature from someone under 18 may not bind them, so this version also asks a parent or guardian to sign. Check your school's own rules on charging families.");
    if (a.borrower === "staff" && (a.late === "fee" || a.damage !== "case"))
        out.push("Many places limit what an employer may charge staff or take from their pay. Ask HR before you use a fee or a repair charge.");
    if (a.late === "fee" && !a.fee.trim())
        out.push("You chose a late fee without an amount, so the agreement has a blank to fill in.");
    return out;
}

function cap(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function esc(text: string) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/** Typed text is escaped here, so the result is safe to insert as HTML. */
export function toHtml(blocks: Block[]): string {
    return blocks
        .map((b) => {
            switch (b.type) {
                case "title":
                    return `<p class="la-title">${esc(b.text)}</p>${b.sub ? `<p class="la-sub">${esc(b.sub)}</p>` : ""}`;
                case "fields":
                    return `<div class="la-fields">${b.labels.map((l) => `<div><span>${esc(l)}</span></div>`).join("")}</div>`;
                case "items":
                    return `<table class="la-items"><thead><tr>${b.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${`<tr>${"<td>&nbsp;</td>".repeat(b.headers.length)}</tr>`.repeat(b.rows)}</tbody></table>`;
                case "text":
                    return `<p>${esc(b.text)}</p>`;
                case "terms":
                    return `<ol>${b.terms.map((t) => `<li><strong>${esc(t.head)}.</strong> ${esc(t.body)}</li>`).join("")}</ol>`;
                case "bullets":
                    return `<ul class="la-rules">${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
                case "signatures":
                    return `<div class="la-sign">${b.people.map((p) => `<div><span>${esc(p)}: signature and date</span></div>`).join("")}</div>`;
                case "pageBreak":
                    return `<div class="la-break"></div>`;
            }
        })
        .join("");
}

/** Shared by the preview and the print window. Sizes are in em, so both scale. */
export const DOCUMENT_CSS = `
.la-doc{color:#171717;line-height:1.4;font-family:Arial,Helvetica,sans-serif}
.la-doc p{margin:0 0 .8em}
.la-doc .la-title{font-size:1.7em;font-weight:700;margin:0 0 .15em;line-height:1.2}
.la-doc .la-sub{font-size:1.1em;color:#525252}
.la-doc .la-fields,.la-doc .la-sign{display:grid;grid-template-columns:1fr 1fr;column-gap:2em;margin:.6em 0 1em}
.la-doc .la-fields>div{border-bottom:1px solid #a3a3a3;padding-top:.85em}
.la-doc .la-fields span,.la-doc .la-sign span{font-size:.85em;color:#525252}
.la-doc .la-items{width:100%;border-collapse:collapse;margin:0 0 1em;table-layout:fixed}
.la-doc .la-items th{font-size:.8em;text-align:left;background:#f5f5f5;font-weight:600}
.la-doc .la-items th,.la-doc .la-items td{border:1px solid #a3a3a3;padding:.25em .4em;vertical-align:top}
.la-doc .la-items th:first-child{width:36%}
.la-doc ol{list-style:decimal;margin:0 0 .5em;padding-left:1.4em}
.la-doc ol li{margin:0 0 .45em}
.la-doc .la-sign{margin-top:2.2em;row-gap:2.4em;break-inside:avoid}
.la-doc .la-sign>div{border-top:1px solid #525252;padding-top:.2em}
.la-doc .la-rules{list-style:none;margin:1.2em 0;padding:0}
.la-doc .la-rules li{font-size:1.4em;border-top:1px solid #d4d4d4;padding:.55em 0}
.la-preview .la-break{border-top:2px dashed #d4d4d4;margin:2.5em 0}
`;

/** The body carries ph-no-capture itself: session replay reads into a frame even when the frame has the class. */
export function toPrintPage(blocks: Block[], paper: "letter" | "a4"): string {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Equipment loan agreement</title><style>@page{size:${paper === "a4" ? "A4" : "letter"};margin:15mm}body{margin:0;font-size:9.5pt}${DOCUMENT_CSS}.la-doc .la-break{break-after:page}</style></head><body class="ph-no-capture"><div class="la-doc">${toHtml(blocks)}</div></body></html>`;
}
